import assert from 'node:assert/strict'
import worker from './worker.js'

const env = {
  DISCORD_OAUTH_CLIENT_ID: '1571232408047456358',
  SESSION_SECRET: 'local-test-session-secret-that-is-long-enough',
  SITE_ORIGIN: 'https://premiere-queue-br.skyzinlegit.workers.dev',
  BOT_API_URL: 'https://premiere-discord-bot.skyzinlegit.workers.dev',
  SITE_API_TOKEN: 'local-test-api-secret',
}
const originalFetch = globalThis.fetch
let botPayload
let botAuthorization
let codeVerifier
let member = true
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input)
  if (url.hostname === 'discord.com' && url.pathname.endsWith('/oauth2/token')) {
    const form = new URLSearchParams(init.body)
    codeVerifier = form.get('code_verifier')
    assert.equal(form.get('client_secret'), null)
    return Response.json({ access_token: 'test-user-token' })
  }
  if (url.hostname === 'discord.com' && url.pathname.endsWith('/users/@me')) {
    assert.equal(init.headers.Authorization, 'Bearer test-user-token')
    return Response.json({ id: '123456789012345678', username: 'sky', global_name: 'Sky', avatar: null })
  }
  if (url.hostname === 'premiere-discord-bot.skyzinlegit.workers.dev' && url.pathname === '/site-api') {
    botAuthorization = init.headers.Authorization
    botPayload = JSON.parse(init.body)
    if (!member) return Response.json({ code: 'guild_required' }, { status: 403 })
    return Response.json({ mode: 5, players: [], queue: { configured: true, count: 0, players: [], position: 0 } })
  }
  throw new Error(`Unexpected test request: ${url}`)
}

try {
  const start = await worker.fetch(new Request('https://premiere-queue-br.skyzinlegit.workers.dev/auth/discord'), env)
  assert.equal(start.status, 302)
  const authorize = new URL(start.headers.get('Location'))
  assert.equal(authorize.searchParams.get('client_id'), env.DISCORD_OAUTH_CLIENT_ID)
  assert.equal(authorize.searchParams.get('scope'), 'identify')
  assert.equal(authorize.searchParams.get('code_challenge_method'), 'S256')
  const cookies = start.headers.getSetCookie()
  const cookieValue = name => cookies.find(value => value.startsWith(`${name}=`)).split(';')[0]
  const state = cookieValue('brhvh_oauth_state').split('=')[1]
  const verifier = cookieValue('brhvh_oauth_verifier').split('=')[1]

  const callback = await worker.fetch(new Request(`https://premiere-queue-br.skyzinlegit.workers.dev/auth/callback?code=temporary&state=${state}&iss=https%3A%2F%2Fdiscord.com`, {
    headers: { Cookie: `${cookieValue('brhvh_oauth_state')}; ${cookieValue('brhvh_oauth_verifier')}` },
  }), env)
  assert.equal(callback.status, 302)
  assert.equal(codeVerifier, verifier)
  const sessionCookie = callback.headers.getSetCookie().find(value => value.startsWith('__Host-brhvh_session=')).split(';')[0]

  const session = await worker.fetch(new Request('https://premiere-queue-br.skyzinlegit.workers.dev/api/session', {
    headers: { Cookie: sessionCookie },
  }), env)
  assert.deepEqual((await session.json()).user, {
    id: '123456789012345678', username: 'sky', globalName: 'Sky', avatar: null,
  })

  const unauthenticated = await worker.fetch(new Request('https://premiere-queue-br.skyzinlegit.workers.dev/api/queue', {
    method: 'POST', headers: { Origin: env.SITE_ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 5, action: 'pull' }),
  }), env)
  assert.equal(unauthenticated.status, 401)

  const stateResponse = await worker.fetch(new Request('https://premiere-queue-br.skyzinlegit.workers.dev/api/state?mode=5', {
    headers: { Cookie: sessionCookie },
  }), env)
  assert.equal(stateResponse.status, 200)
  assert.equal((await stateResponse.json()).queue.configured, true)
  assert.equal(botAuthorization, `Bearer ${env.SITE_API_TOKEN}`)
  assert.equal(botPayload.action, 'site-state')
  assert.equal(botPayload.user, '123456789012345678')

  const pull = await worker.fetch(new Request('https://premiere-queue-br.skyzinlegit.workers.dev/api/queue', {
    method: 'POST', headers: { Cookie: sessionCookie, Origin: env.SITE_ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 5, action: 'pull' }),
  }), env)
  assert.equal(pull.status, 200)
  assert.equal(botPayload.action, 'queue-change')
  assert.equal(botPayload.change, 'pull')
  assert.equal(botPayload.user, '123456789012345678')
  assert.equal(botPayload.name, 'Sky')
  member = false
  const removed = await worker.fetch(new Request(`${env.SITE_ORIGIN}/api/session`, { headers: { Cookie: sessionCookie } }), env)
  assert.equal((await removed.json()).member, false)
  for (const path of ['/api/state?mode=5', '/api/leaderboard?mode=5', '/api/queue?mode=5', '/api/profile']) {
    assert.equal((await worker.fetch(new Request(env.SITE_ORIGIN + path), env)).status, 401)
    assert.equal((await worker.fetch(new Request(env.SITE_ORIGIN + path, { headers: { Cookie: sessionCookie } }), env)).status, 403)
  }
  console.log('OAuth Discord com PKCE, sessão assinada, fila autenticada e chamada privada ao bot OK')
} finally {
  globalThis.fetch = originalFetch
}
