import { useEffect, useRef, useState } from 'react'
import './App.css'
import ModeSelector from './components/ModeSelector'
import { describeMap, gameModes } from './data/modes'

const modes = { '5v5': 5, '2v2': 2 }
const pages = { lobby: 'Lobby', ranking: 'Ranking', partidas: 'Partidas', perfil: 'Meu perfil' }
const stages = { vote: 'Votação de capitães', draft: 'Escolha dos times', veto: 'Veto de mapas', assigned: 'Mapa escolhido', live: 'Em jogo' }
const number = new Intl.NumberFormat('pt-BR')
const readPage = () => Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'lobby'

async function api(path, options) {
  const response = await fetch(path, { cache: 'no-store', ...options })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw Object.assign(new Error(data.error || 'Não foi possível carregar os dados.'), { status: response.status })
  return data
}

function useResource(path, interval, revision) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    let timer
    async function load() {
      try {
        const data = await api(path, { signal: controller.signal })
        if (!controller.signal.aborted) setResult({ path, data, receivedAt: Date.now() })
      } catch (error) {
        if (!controller.signal.aborted) setResult(current => ({ path,
          data: ![401, 403].includes(error.status) && current?.path === path ? current.data : null,
          error: error.message,
        }))
      } finally {
        if (interval && !controller.signal.aborted) timer = setTimeout(load, interval)
      }
    }
    load()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [path, interval, revision, attempt])
  const current = result?.path === path ? result : null
  return { ...current, retry: () => setAttempt(value => value + 1),
    setData: data => setResult({ path, data, receivedAt: Date.now() }) }
}

function Avatar({ user, className = '' }) {
  const name = user?.globalName || user?.username || 'Jogador'
  return user?.avatar
    ? <img className={`avatar ${className}`} src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`} alt="" />
    : <span aria-hidden="true" className={`avatar ${className}`}>{name.slice(0, 1).toUpperCase()}</span>
}

function Login() {
  return <a className="button primary" href="/auth/discord">Entrar com Discord <span aria-hidden="true">↗</span></a>
}

function Feedback({ children, error = false, retry }) {
  return <div className={`feedback ${error ? 'feedback-error' : ''}`} role={error ? 'alert' : 'status'}>
    <span>{children}</span>{retry && <button className="button quiet" onClick={retry}>Tentar de novo</button>}
  </div>
}

function Empty({ title, children }) {
  return <div className="empty-state"><h2>{title}</h2>{children}</div>
}

function AccessGate({ session }) {
  if (session.error) return <Feedback error retry={session.retry}>{session.error}</Feedback>
  if (!session.data) return <Feedback>Verificando acesso…</Feedback>
  return <section className="panel access-panel">
    <Empty title={session.data.user ? 'Entre no servidor do BR hvh' : 'Acesso para membros do BR hvh'}>
      <p>{session.data.user
        ? 'Aceite o convite com a mesma conta que você conectou ao site. Depois, confirme seu acesso aqui.'
        : 'Entre no servidor do Discord e conecte sua conta para abrir o lobby, o ranking e o perfil.'}</p>
      <div className="access-actions">
        <a className={`button ${session.data.user ? 'primary' : 'secondary'}`} href="https://discord.gg/96DN6f8nee" target="_blank" rel="noreferrer">Entrar no servidor ↗</a>
        {session.data.user ? <button className="button secondary" onClick={session.retry}>Já entrei · verificar acesso</button> : <Login />}
      </div>
    </Empty>
  </section>
}

function outcome(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`
}

function Mascot() {
  return <div className="mascot" role="img" aria-label="BR HvH, mascote dourado">
    <span className="mascot-br" aria-hidden="true">BR</span>
    <span className="mascot-letter mascot-left" aria-hidden="true">H</span>
    <span className="mascot-letter mascot-v" aria-hidden="true">v</span>
    <span className="mascot-letter mascot-right" aria-hidden="true">H</span>
    <img src="/images/mascot-gold.png" alt="" width="384" height="576" />
  </div>
}

function Wordmark() {
  return <svg className="wordmark" viewBox="0 0 132 34" aria-hidden="true">
    <defs>
      <clipPath id="brand-glyphs">
        <text x="1" y="27" textLength="129" lengthAdjust="spacingAndGlyphs">BR HvH</text>
      </clipPath>
      <path id="brand-motto-path" d="M 64,12 Q 86,10 110,25" />
    </defs>
    <g clipPath="url(#brand-glyphs)">
      <path fill="#35b76d" d="M0 0h132v34H0z" />
      <path fill="#ffdd54" d="M-6 22 52 0h38l49 13-48 22H24z" />
      <circle fill="#1356ad" cx="88" cy="21" r="20" />
      <path fill="none" stroke="#fffbe6" strokeWidth="5.4" d="M64 11q23-2 46 13" />
      <text className="wordmark-motto"><textPath href="#brand-motto-path" startOffset="20%">ORDEM E PROGRESSO</textPath></text>
      <path fill="#fffbe6" d="m78 18 .6 1.1 1.3.2-.9.9.2 1.3-1.2-.6-1.1.6.2-1.3-.9-.9 1.3-.2zm15 9 .6 1.1 1.3.2-.9.9.2 1.3-1.2-.6-1.1.6.2-1.3-.9-.9 1.3-.2zm-8-4 .5.8 1 .1-.7.7.2 1-.9-.5-.8.5.1-1-.7-.7 1-.1zm8-20 .6.9 1.1.2-.8.7.2 1.1-.9-.5-1 .5.2-1.1-.8-.7 1.1-.2z" />
      <circle fill="#fffbe6" cx="100" cy="23" r=".9" />
      <circle fill="#fffbe6" cx="79" cy="25" r=".7" />
    </g>
    <text x="1" y="27" textLength="129" lengthAdjust="spacingAndGlyphs" fill="none" stroke="#f7efb0" strokeWidth=".65">BR HvH</text>
  </svg>
}

function MapPool({ maps, match, mode }) {
  const remaining = match?.remainingMaps
  return <section className="panel side-panel" aria-labelledby="map-pool-title">
    <h2 id="map-pool-title">Mapas do {mode}</h2>
    {!maps?.length ? <p className="map-caption">Aguardando a lista do bot.</p> : <>
      <p className="map-caption">{remaining ? `Vez do Time ${match.vetoTeam === 1 ? 'A' : 'B'} no Discord` : 'Pool de veto do Discord'}</p>
      <ul className="map-list">{maps.map(id => {
        const { name, image } = describeMap(id)
        const banned = remaining && !remaining.includes(id)
        const picked = match?.map === id
        return <li key={id} className={banned ? 'map-banned' : picked ? 'map-picked' : ''}>
          {image && <img src={image} alt="" width="640" height="360" loading="lazy" />}
          <span>{name}{banned && <small>Vetado</small>}{picked && <small>Escolhido</small>}</span>
        </li>
      })}</ul>
    </>}
  </section>
}

function Lobby({ mode, setMode, resource, session, onQueue, busy, notice }) {
  const { data, error, retry } = resource
  const { players: capacity } = gameModes[mode]
  const queue = data?.queue
  const players = queue?.players ?? []
  const position = queue?.position || 0
  const vacancies = Math.max(0, capacity - (queue?.count ?? 0))
  const match = data?.match
  const serverOnline = data?.server?.seenAt && resource.receivedAt - data.server.seenAt < 90000
  const filled = Boolean(queue?.configured && vacancies === 0)
  const status = error ? 'Dados desatualizados' : !queue ? 'Carregando fila…' : !queue.configured ? 'Fila indisponível' : filled ? 'Fila completa' : 'Fila aberta'
  const user = session.data?.user

  return <div className="lobby-layout">
    <section className="panel queue-panel" aria-labelledby="queue-title">
      <div className="panel-header">
        <div><h2 id="queue-title">Fila competitiva</h2><p>Online no Brasil · seleção por ordem de chegada</p></div>
        <span className={`status-chip ${queue?.configured && !error ? 'positive' : ''}`}><i />{status}</span>
      </div>
      <ModeSelector value={mode} onChange={setMode} disabled={busy} />
      <div className="queue-action">
        <div className="queue-count">
          <strong>{queue?.configured ? queue.count : '—'}</strong>
          <div><b>buscando</b><small>{queue?.configured ? (filled ? 'Aguardando formação da partida' : `${vacancies} ${vacancies === 1 ? 'vaga livre' : 'vagas livres'}`) : `${capacity} vagas por partida`}</small></div>
        </div>
        {session.error ? <button className="button secondary" onClick={session.retry}>Recarregar sessão</button>
          : !session.data ? <button className="button primary" disabled>Carregando…</button>
          : user ? <button className={`button ${position ? 'secondary' : 'primary'} queue-button`} disabled={busy || !queue?.configured || Boolean(error) || (!position && data?.steamLinked === false)} onClick={() => onQueue(position ? 'leave' : 'pull')}>
            {busy ? 'Aguarde…' : position ? 'Sair da busca' : 'Puxar'}<span aria-hidden="true">{position ? '×' : '→'}</span>
          </button> : <Login />}
      </div>
      {notice && <Feedback error={notice.error}>{notice.text}</Feedback>}
      {error && <Feedback error retry={retry}>{data ? 'Mostrando a última fila carregada.' : error}</Feedback>}
      {user && data?.steamLinked === false && !position && <Feedback>Vincule e selecione seu SteamID64 com <code>/steam</code> no Discord para puxar.</Feedback>}
      {position > 0 && !error && <p className="position">Você está em <strong>{position}º</strong> na fila.</p>}
      {match && <div className="match-callout"><div><b>Partida #{match.number}</b><p>{stages[match.stage] || 'Em preparação'}{match.map ? ` · ${describeMap(match.map).name}` : ''}</p></div>{match.url && <a className="button secondary" href={match.url} target="_blank" rel="noreferrer">Abrir no Discord ↗</a>}</div>}
      {queue?.configured && <>
        <div className="seats-header"><h3>Vagas da próxima partida</h3><span>{Math.min(players.length, capacity)} / {capacity} ocupadas</span></div>
        <ol className="seats">
          {Array.from({ length: capacity }, (_, index) => {
            const player = players[index]
            const isYou = player?.id === user?.id && Boolean(player)
            return <li key={index} className={`${player ? 'occupied' : 'vacant'} ${isYou ? 'you' : ''}`}><span className="seat-number">{String(index + 1).padStart(2, '0')}</span><span className="seat-name" title={player?.name}>{player?.name ?? 'Vaga livre'}</span>{isYou && <small>Você</small>}</li>
          })}
        </ol>
        {players.length > capacity && <details className="waitlist"><summary>Mais {players.length - capacity} na fila</summary><ol start={capacity + 1}>{players.slice(capacity).map(player => <li key={player.id}>{player.name}{player.id === user?.id ? ' (você)' : ''}</li>)}</ol></details>}
      </>}
    </section>
    <aside className="lobby-aside" aria-label="Informações da partida">
      <section className="panel side-panel"><h2>Servidor <span className="region">BR</span></h2>
        <p className={`server-state ${serverOnline && !error ? 'positive' : ''}`}><i />{error || !data ? 'Status indisponível' : serverOnline ? 'Conectado ao MatchZy' : 'Aguardando sinal'}</p>
        {serverOnline && !error && <p className="server-players"><span>Jogadores no servidor</span><strong>{data.server.connectedPlayers}</strong></p>}
      </section>
      <section className="panel side-panel"><h2>Da fila ao servidor</h2>
        <ol className="steps"><li><span>1</span> Entre na busca</li><li><span>2</span> Vote nos capitães no Discord</li><li><span>3</span> Acompanhe o veto e conecte</li></ol>
      </section>
      <MapPool maps={match?.mapPool ?? data?.mapPool} match={match} mode={mode} />
    </aside>
  </div>
}

function Ranking({ mode, setMode, resource }) {
  const { data, error, retry } = resource
  return <section className="panel data-panel">
    <div className="panel-header"><div><h2>Classificação {mode}</h2><p>O mesmo rating que aparece no Discord.</p></div></div>
    <ModeSelector value={mode} onChange={setMode} />
    {error && <Feedback error retry={retry}>{error}</Feedback>}
    {!data && !error && <Feedback>Carregando ranking…</Feedback>}
    {data && (data.players.length ? <div className="table-wrap" tabIndex={0} role="region" aria-label="Tabela de classificação"><table><thead><tr><th>#</th><th>Jogador</th><th>Rating</th><th>V</th><th>D</th></tr></thead><tbody>
      {data.players.map((player, index) => <tr key={player.id}><td>{index + 1}</td><td>{player.name}</td><td className="rating">{number.format(player.elo)}</td><td>{player.wins}</td><td>{player.losses}</td></tr>)}
    </tbody></table></div> : <Empty title="Ainda sem classificação"><p>O ranking começa com 1.000 pontos por jogador. Os nomes aparecem após as primeiras partidas concluídas.</p></Empty>)}
  </section>
}

function AccountPage({ page, user, session, profile, mode, setMode }) {
  if (session.error) return <Feedback error retry={session.retry}>{session.error}</Feedback>
  if (!session.data) return <Feedback>Carregando sessão…</Feedback>
  if (!user) return <section className="panel"><Empty title="Conecte sua conta"><p>Use o Discord para ver seu rating e histórico de partidas.</p><Login /></Empty></section>
  const { data, error, retry } = profile
  if (error && !data) return <Feedback error retry={retry}>{error}</Feedback>
  if (!data) return <Feedback>Carregando seus dados…</Feedback>
  const matches = data.matches.filter(match => match.mode === modes[mode])
  return <section className="panel data-panel">
    {error && <Feedback error retry={retry}>{error}</Feedback>}
    {page === 'perfil' ? <>
      <div className="profile-header"><Avatar user={user} /><div><h2>{user.globalName || user.username}</h2><p>Conta conectada pelo Discord</p></div></div>
      <div className="rating-cards">{Object.entries(modes).map(([label, value]) => {
        const score = data.ratings[value]
        return <article key={label}><span>{label}</span><strong>{number.format(score?.elo ?? 1000)}</strong><small>{outcome(score?.wins ?? 0, 'vitória', 'vitórias')} · {outcome(score?.losses ?? 0, 'derrota', 'derrotas')}</small></article>
      })}</div>
      <a className="button secondary profile-link" href="#partidas">Ver histórico de partidas →</a>
    </> : <>
      <div className="panel-header"><div><h2>Seu histórico</h2><p>Resultados registrados na liga.</p></div></div>
      <ModeSelector value={mode} onChange={setMode} />
      {matches.length ? <div className="table-wrap" tabIndex={0} role="region" aria-label="Tabela de partidas"><table><thead><tr><th>Resultado</th><th>Mapa</th><th>Placar</th></tr></thead><tbody>
        {matches.map(match => <tr key={match.number}><td className={match.won ? 'rating' : ''}>{match.won ? 'Vitória' : 'Derrota'}</td><td>{match.map ?? '—'}</td><td>{match.score ?? '—'}</td></tr>)}
      </tbody></table></div> : <Empty title={`Sem partidas no ${mode}`}><p>As partidas concluídas neste modo aparecem aqui.</p><a className="button secondary" href="#lobby">Ir para a fila →</a></Empty>}
    </>}
  </section>
}

export default function App() {
  const [page, setPage] = useState(readPage)
  const [mode, setMode] = useState('5v5')
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const actionLock = useRef(false)
  const session = useResource('/api/session', 15000, revision)
  const user = session.data?.user
  const allowed = session.data?.member && !session.error
  const state = useResource(allowed && (page === 'lobby' || page === 'ranking') ? `/api/state?mode=${modes[mode]}` : null, 15000, revision)
  const profile = useResource(allowed && (page === 'perfil' || page === 'partidas') ? '/api/profile' : null, 30000, revision)
  const [authNotice] = useState(() => new URLSearchParams(location.search).get('auth'))

  useEffect(() => {
    function navigate() { setPage(readPage()); setNotice(null) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  async function queueAction(action) {
    if (actionLock.current) return
    actionLock.current = true
    setBusy(true)
    setNotice(null)
    try {
      const result = await api('/api/queue', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: modes[mode], action }),
      })
      if (state.data) state.setData({ ...state.data, queue: { ...state.data.queue,
        count: result.count, position: result.position, players: result.players } })
      setNotice({ mode, text: result.match ? `Partida #${result.match} encontrada. Acompanhe no Discord.`
        : action === 'pull' ? `Você entrou na busca ${mode}.` : `Você saiu da busca ${mode}.` })
    } catch (error) {
      setNotice({ mode, error: true, text: error.message })
    } finally {
      setRevision(value => value + 1)
      setBusy(false)
      actionLock.current = false
    }
  }

  async function logout() {
    if (actionLock.current) return
    actionLock.current = true
    setBusy(true)
    try { await api('/api/logout', { method: 'POST' }); location.assign('/') }
    catch (error) { setNotice({ error: true, text: error.message }); setBusy(false); actionLock.current = false }
  }

  return <>
    <a className="skip" href="#main-content" onClick={event => {
      event.preventDefault()
      document.getElementById('main-content').focus()
    }}>Ir para o conteúdo</a>
    <div className="stadium-background" aria-hidden="true" />
    <header className="site-header"><div className="shell header-inner">
      <a className="brand" href="#lobby" aria-label="BR HvH"><Wordmark /></a>
      {allowed && <nav aria-label="Navegação principal">{Object.entries(pages).map(([id, name]) => <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined}>{name}</a>)}</nav>}
      <div className="account">
        {user ? <><a href="#perfil" className="account-link"><Avatar user={user} /><span>{user.globalName || user.username}</span></a><button className="button quiet" disabled={busy} onClick={logout}>Sair</button></> : session.data && <a className="button secondary header-login" href="/auth/discord">Entrar com Discord</a>}
      </div>
    </div></header>
    <main className="shell main-content" id="main-content" tabIndex={-1}>
      <div className={`page-heading ${!allowed || page === 'lobby' ? 'lobby-heading' : ''}`}>
        <div><p>{!allowed || page === 'lobby' ? 'COUNTER-STRIKE 2 · BRASIL' : 'BR HVH'}</p><h1>{!allowed ? 'BR HvH' : page === 'lobby' ? 'Lobby competitivo' : pages[page]}</h1></div>
        {(!allowed || page === 'lobby') && <Mascot />}
      </div>
      {authNotice && !user && <Feedback error>{authNotice === 'expired' ? 'O login expirou. Entre com Discord de novo.' : 'O login não foi concluído. Tente entrar com Discord novamente.'}</Feedback>}
      {notice && !notice.mode && <Feedback error={notice.error}>{notice.text}</Feedback>}
      {!allowed ? <AccessGate session={session} /> : <>
        {page === 'lobby' && <Lobby mode={mode} setMode={setMode} resource={state} session={session} onQueue={queueAction} busy={busy} notice={notice?.mode === mode ? notice : null} />}
        {page === 'ranking' && <Ranking mode={mode} setMode={setMode} resource={state} />}
        {(page === 'perfil' || page === 'partidas') && <AccountPage page={page} user={user} session={session} profile={profile} mode={mode} setMode={setMode} />}
      </>}
    </main>
    <footer className="shell footer"><span>BR HvH</span><span>Imagens dos mapas · Counter-Strike 2</span></footer>
  </>
}
