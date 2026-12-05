const bytesToBase64Url = bytes => {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};
const base64UrlToBytes = value => {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
};
const json = (data, status = 200, extraHeaders = {}) => Response.json(data, {
  status,
  headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extraHeaders },
});
const cookie = (name, value, maxAge) =>
  `${name}=${value}; Path=/; Max-Age=${maxAge}; Secure; HttpOnly; SameSite=Lax`;
function redirectWithCookies(location, cookies, status = 302) {
  const headers = new Headers({ Location: location, "Cache-Control": "no-store" });
  for (const value of cookies) headers.append("Set-Cookie", value);
  return new Response(null, { status, headers });
}
const getCookie = (request, name) => request.headers.get("Cookie")?.split(";")
  .map(part => part.trim()).find(part => part.startsWith(`${name}=`))?.slice(name.length + 1) ?? "";
const keyFor = secret => crypto.subtle.importKey("raw", new TextEncoder().encode(secret),
  { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
const sign = async (payload, secret) => {
  const signature = await crypto.subtle.sign("HMAC", await keyFor(secret), new TextEncoder().encode(payload));
  return bytesToBase64Url(new Uint8Array(signature));
};

async function createSession(user, secret) {
  const data = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({
    id: user.id,
    username: user.username,
    globalName: user.global_name ?? user.username,
    avatar: user.avatar ?? null,
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
  })));
  return `${data}.${await sign(data, secret)}`;
}

async function readSession(request, secret) {
  if (!secret) return null;
  const token = getCookie(request, "__Host-brhvh_session");
  const [data, signature, extra] = token.split(".");
  if (!data || !signature || extra !== undefined) return null;
  try {
    const valid = await crypto.subtle.verify("HMAC", await keyFor(secret),
      base64UrlToBytes(signature), new TextEncoder().encode(data));
    if (!valid) return null;
    const user = JSON.parse(new TextDecoder().decode(base64UrlToBytes(data)));
    return user.exp > Date.now() / 1000 ? user : null;
  } catch {
    return null;
  }
}

function originFor(request, env) {
  return new URL(env.SITE_ORIGIN || request.url).origin;
}

function redirectUri(request, env) {
  return new URL("/auth/callback", originFor(request, env)).toString();
}

function validMode(value) {
  const mode = Number(value);
  return [2, 5].includes(mode) ? mode : null;
}

async function botRequest(env, payload) {
  if (!env.BOT_API_URL || !env.SITE_API_TOKEN)
    return json({ error: "A integração com o bot ainda não foi configurada." }, 503);
  let response;
  try {
    const url = new URL("/site-api", env.BOT_API_URL);
    const options = {
      method: "POST",
      headers: { Authorization: `Bearer ${env.SITE_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    };
    response = env.BOT_SERVICE ? await env.BOT_SERVICE.fetch(url, options) : await fetch(url, options);
  } catch {
    return json({ error: "Não consegui conectar ao serviço de partidas." }, 502);
  }
  const data = await response.json().catch(() => ({ error: "Resposta inválida do bot." }));
  return json(data, response.status);
}

function sameOrigin(request, env) {
  return request.headers.get("Origin") === originFor(request, env);
}

async function route(request, env) {
  const url = new URL(request.url);
  if (url.pathname === "/auth/discord" && request.method === "GET") {
    if (!env.DISCORD_OAUTH_CLIENT_ID || !env.SESSION_SECRET)
      return new Response("Login Discord pendente de configuração no Worker.", { status: 503 });
    const state = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
    const verifier = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(48)));
    const challenge = bytesToBase64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
    const authorize = new URL("https://discord.com/oauth2/authorize");
    authorize.searchParams.set("response_type", "code");
    authorize.searchParams.set("client_id", env.DISCORD_OAUTH_CLIENT_ID);
    authorize.searchParams.set("scope", "identify");
    authorize.searchParams.set("state", state);
    authorize.searchParams.set("redirect_uri", redirectUri(request, env));
    authorize.searchParams.set("code_challenge", challenge);
    authorize.searchParams.set("code_challenge_method", "S256");
    return redirectWithCookies(authorize.toString(), [
      cookie("brhvh_oauth_state", state, 600), cookie("brhvh_oauth_verifier", verifier, 600),
    ]);
  }

  if (url.pathname === "/auth/callback" && request.method === "GET") {
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const storedState = getCookie(request, "brhvh_oauth_state");
    const verifier = getCookie(request, "brhvh_oauth_verifier");
    const clearState = cookie("brhvh_oauth_state", "", 0);
    const clearVerifier = cookie("brhvh_oauth_verifier", "", 0);
    const clearOAuthCookies = [clearState, clearVerifier];
    if (!code || !state || !storedState || state !== storedState || !verifier ||
        (url.searchParams.has("iss") && url.searchParams.get("iss") !== "https://discord.com"))
      return redirectWithCookies(new URL("/?auth=expired", originFor(request, env)).toString(), clearOAuthCookies);
    if (!env.DISCORD_OAUTH_CLIENT_ID || !env.SESSION_SECRET)
      return redirectWithCookies(new URL("/?auth=setup", originFor(request, env)).toString(), clearOAuthCookies, 303);

    const tokenResponse = await fetch("https://discord.com/api/v10/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.DISCORD_OAUTH_CLIENT_ID,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri(request, env),
        code_verifier: verifier,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!tokenResponse.ok)
      return redirectWithCookies(new URL("/?auth=failed", originFor(request, env)).toString(), clearOAuthCookies);
    const token = await tokenResponse.json();
    const userResponse = await fetch("https://discord.com/api/v10/users/@me", {
      headers: { Authorization: `Bearer ${token.access_token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!userResponse.ok)
      return redirectWithCookies(new URL("/?auth=failed", originFor(request, env)).toString(), clearOAuthCookies);
    const user = await userResponse.json();
    const session = await createSession(user, env.SESSION_SECRET);
    const headers = new Headers({ Location: new URL("/", originFor(request, env)).toString(), "Cache-Control": "no-store" });
    headers.append("Set-Cookie", clearState);
    headers.append("Set-Cookie", clearVerifier);
    headers.append("Set-Cookie", cookie("__Host-brhvh_session", session, 7 * 24 * 60 * 60));
    return new Response(null, { status: 302, headers });
  }

  if (url.pathname === "/api/session" && request.method === "GET") {
    const user = await readSession(request, env.SESSION_SECRET);
    if (!user) return json({ user: null, member: false });
    const membership = await botRequest(env, { action: "membership", user: user.id });
    if (!membership.ok && membership.status !== 403) return membership;
    const { id, username, globalName, avatar } = user;
    return json({ user: { id, username, globalName, avatar }, member: membership.ok });
  }

  if (url.pathname === "/api/logout" && request.method === "POST") {
    if (!sameOrigin(request, env)) return json({ error: "Origem inválida." }, 403);
    return json({ ok: true }, 200, { "Set-Cookie": cookie("__Host-brhvh_session", "", 0) });
  }

  const user = url.pathname.startsWith("/api/") ? await readSession(request, env.SESSION_SECRET) : null;
  if (url.pathname.startsWith("/api/") && !user)
    return json({ error: "Entre com Discord para acessar." }, 401);

  if (url.pathname === "/api/leaderboard" && request.method === "GET") {
    const mode = validMode(url.searchParams.get("mode"));
    if (!mode) return json({ error: "Modo inválido." }, 400);
    return botRequest(env, { action: "leaderboard", mode, user: user.id });
  }

  if (url.pathname === "/api/state" && request.method === "GET") {
    const mode = validMode(url.searchParams.get("mode"));
    if (!mode) return json({ error: "Modo inválido." }, 400);
    return botRequest(env, { action: "site-state", mode, user: user.id });
  }

  if (url.pathname === "/api/queue" && request.method === "GET") {
    const mode = validMode(url.searchParams.get("mode"));
    if (!mode) return json({ error: "Modo inválido." }, 400);
    return botRequest(env, { action: "queue-status", mode, user: user.id });
  }

  if (url.pathname === "/api/queue" && request.method === "POST") {
    if (!sameOrigin(request, env)) return json({ error: "Origem inválida." }, 403);
    const input = await request.json().catch(() => null);
    const mode = validMode(input?.mode);
    if (!mode || !["pull", "leave"].includes(input?.action))
      return json({ error: "Pedido inválido." }, 400);
    return botRequest(env, {
      action: "queue-change", mode, change: input.action,
      user: user.id, name: user.globalName || user.username,
    });
  }

  if (url.pathname === "/api/profile" && request.method === "GET") {
    return botRequest(env, { action: "profile", user: user.id });
  }

  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/"))
    return json({ error: "Rota não encontrada." }, 404);
  return env.ASSETS.fetch(request);
}

export default { fetch: route };
