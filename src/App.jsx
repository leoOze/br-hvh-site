import { useCallback, useEffect, useState } from 'react'
import './App.css'
import ModeSelector from './components/ModeSelector'
import { gameModes } from './data/modes'

const modeNames = { '2v2': 2, '5v5': 5 }
const labels = { Lobby: 'LOBBY COMPETITIVO', Ranking: 'RANKING', Partidas: 'PARTIDAS', 'Meu perfil': 'MEU PERFIL' }

async function api(path, options) {
  const response = await fetch(path, { credentials: 'same-origin', cache: 'no-store', ...options })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Não consegui carregar esses dados agora.')
  return data
}

function avatarUrl(user) {
  if (!user?.avatar) return null
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
}

export default function App() {
  const [mode, setMode] = useState('5v5')
  const [page, setPage] = useState('Lobby')
  const [user, setUser] = useState(null)
  const [state, setState] = useState(null)
  const [profile, setProfile] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const next = await api(`/api/state?mode=${modeNames[mode]}`)
      setState(next)
      setError('')
    } catch (issue) {
      setError(issue.message)
    } finally {
      setLoaded(true)
    }
  }, [mode])

  const refreshProfile = useCallback(async () => {
    if (!user) { setProfile(null); return }
    try { setProfile(await api('/api/profile')) }
    catch (issue) { setError(issue.message) }
  }, [user])

  useEffect(() => {
    api('/api/session').then(({ user: current }) => setUser(current)).catch(() => setUser(null))
    const auth = new URLSearchParams(location.search).get('auth')
    if (auth === 'expired') setNotice('O login expirou. Tente entrar com o Discord de novo.')
    if (auth === 'failed') setNotice('O Discord não concluiu o login. Confira a URL de retorno do aplicativo.')
    if (auth) history.replaceState(null, '', location.pathname)
  }, [])

  useEffect(() => { refresh() }, [refresh])
  useEffect(() => {
    const timer = setInterval(refresh, 30000)
    return () => clearInterval(timer)
  }, [refresh])
  useEffect(() => { if (page === 'Meu perfil') refreshProfile() }, [page, refreshProfile])

  const searching = Boolean(state?.queue?.position)
  const queueAction = async action => {
    if (!user) { location.href = '/auth/discord'; return }
    setBusy(true); setNotice('')
    try {
      const result = await api('/api/queue', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: modeNames[mode], action }),
      })
      if (result.match) setNotice('Time completo. O bot publicou a partida no Discord para começar os capitães e o veto.')
      else if (action === 'pull') setNotice(`Você entrou na busca ${mode}. Sua posição: ${result.position}.`)
      else setNotice(`Você saiu da busca ${mode}.`)
      await refresh()
    } catch (issue) { setError(issue.message) }
    finally { setBusy(false) }
  }

  const logout = async () => {
    try {
      await api('/api/logout', { method: 'POST' })
      setUser(null); setProfile(null); setNotice('Você saiu da sua conta.')
    } catch (issue) { setError(issue.message) }
  }

  const players = state?.queue?.players ?? []
  const rows = state?.players ?? []
  const maps = gameModes[mode].maps
  const serverSeen = state?.server?.seenAt && Date.now() - state.server.seenAt < 90000

  return <div className="shell">
    <div className="utility"><span>COUNTER-STRIKE · COMUNIDADE BRASILEIRA</span><span>BR / PT-BR</span></div>
    <header>
      <a className="brand" href="#inicio" onClick={() => setPage('Lobby')}><b className="mark">BR</b><span>BR hvh<small>COMPETITIVO</small></span></a>
      <p className="motto">O jogo mudou.<br/><strong>A resenha continua.</strong></p>
      {user ? <div className="account"><span className="account-name">{user.globalName || user.username}</span><button onClick={logout}>Sair</button></div>
        : <a className="login" href="/auth/discord">Entrar com Discord</a>}
    </header>
    <nav aria-label="Navegação principal">{Object.keys(labels).map(item => <button key={item} aria-current={page === item ? 'page' : undefined} className={page === item ? 'active' : ''} onClick={() => { setPage(item); setNotice(''); setError('') }}>{item}</button>)}<span>{mode.toUpperCase()} · BRASIL</span></nav>
    <main>
      <div className="heading"><div><span className="eyebrow">SEM COMPLICAÇÃO. SÓ COUNTER-STRIKE.</span><h1>{labels[page]}</h1></div><span className="badge">BRASIL · COMPETITIVO</span></div>
      {notice && <div role="status" className="notice">{notice}<button aria-label="Fechar aviso" onClick={() => setNotice('')}>×</button></div>}
      {error && <div role="alert" className="notice error-notice">{error}<button aria-label="Fechar erro" onClick={() => setError('')}>×</button></div>}

      {page === 'Lobby' && <div className="columns"><div>
        <section className="panel">
          <div className="title"><h2>Encontre uma partida</h2><span className="brazil-label"><span className="brazil-flag" aria-hidden="true"/>BRASIL</span></div>
          <ModeSelector value={mode} onChange={value => { setMode(value); setNotice('') }}/>
          <div className="banner"><div><span className="eyebrow">MODO DE JOGO</span><h2>{mode === '5v5' ? 'Cinco contra cinco.' : 'Sua dupla. Seu jogo.'}</h2><p>Entre na busca. O sistema puxa o time quando fechar.<br/>Capitães e veto começam no Discord.</p></div><div className="stamp">{mode}<small>COMPETITIVO</small></div></div>
          <div className="details"><div><small>FORMATO</small><strong>{gameModes[mode].players} jogadores</strong></div><div><small>RATING</small><strong>Não influencia a fila</strong></div><div><small>IDENTIDADE</small><strong>Discord</strong></div></div>
          <div className="action"><div className="search-state"><strong>{state?.queue?.count ?? 0}</strong><span>buscando agora</span>{searching && <small>Você está em {state.queue.position}º</small>}</div>
            <button className="primary" disabled={busy || !loaded} onClick={() => queueAction(searching ? 'leave' : 'pull')}>{busy ? 'Aguarde…' : searching ? 'Sair da busca' : 'Puxar'}</button>
            <p>{user ? `Logado como ${user.globalName || user.username}.` : 'Entre com Discord para entrar na busca. Você precisa vincular o SteamID64 no bot.'}</p>
          </div>
        </section>
        <section className="panel"><div className="title"><h2>Mapas do modo</h2><span>VETO NO DISCORD</span></div><p className="map-note">O mapa será definido pelos capitães depois que o time for formado.</p><div className="maps">{maps.map((map, i) => <div key={map} className={`map tone-${i % 3}`}><strong>{map}</strong></div>)}</div></section>
      </div><aside>
        <section className="panel"><div className="title"><h2>{user ? 'Seu perfil' : 'Sua conta'}</h2></div><div className="identity">
          {user && avatarUrl(user) ? <img className="avatar" src={avatarUrl(user)} alt=""/> : <div className="avatar">{user ? (user.globalName || user.username).slice(0, 1).toUpperCase() : '?'}</div>}
          <strong>{user ? (user.globalName || user.username) : 'Uma conta Discord'}</strong><p>{user ? 'Seu rating e sua fila são os mesmos do bot.' : 'Entre para buscar partidas e acompanhar seu rating.'}</p>
          {user ? <button onClick={() => setPage('Meu perfil')}>Ver perfil</button> : <a className="secondary-link" href="/auth/discord">Conectar Discord</a>}
        </div></section>
        <section className="panel"><div className="title"><h2>Quem está buscando</h2><span>{state?.queue?.count ?? 0} / {gameModes[mode].players}</span></div>
          <ol className="queue-list">{players.map(player => <li key={player.id}>{player.name}{user?.id === player.id && <span>você</span>}</li>)}{!players.length && <li className="muted-row">Ninguém na busca por enquanto.</li>}</ol>
        </section>
        <section className="panel server"><div className="title"><h2>Servidor</h2></div><strong>BR hvh · Brasil</strong><p className={serverSeen ? 'server-ready' : ''}>{serverSeen ? 'Conectado ao MatchZy' : 'Aguardando sinal do servidor'}</p><div>Jogadores <span>{state?.server?.connectedPlayers ?? 0}</span></div></section>
      </aside></div>}

      {page === 'Ranking' && <section className="panel data-panel"><div className="title"><h2>Ranking {mode}</h2><span>Rating novo · começa em 1000</span></div><ModeSelector value={mode} onChange={setMode}/>{rows.length ? <div className="table-wrap"><table><thead><tr><th>#</th><th>Jogador</th><th>Rating</th><th>Vitórias</th><th>Derrotas</th></tr></thead><tbody>{rows.map((row, index) => <tr key={row.id}><td>{index + 1}</td><td>{row.name}{user?.id === row.id && <small> você</small>}</td><td className="rating-value">{row.elo}</td><td>{row.wins}</td><td>{row.losses}</td></tr>)}</tbody></table></div> : <div className="empty-state"><h2>Nenhum resultado ainda.</h2><p>O ranking BR hvh começa zerado. Cada partida concluída atualiza o mesmo rating no site e no Discord.</p></div>}</section>}

      {page === 'Partidas' && <section className="panel data-panel"><div className="title"><h2>Partidas recentes</h2><span>{mode}</span></div>{user ? <MatchHistory profile={profile} onLoad={refreshProfile}/> : <div className="empty-state"><h2>Entre com Discord para ver seu histórico.</h2><a className="secondary-link" href="/auth/discord">Entrar com Discord</a></div>}</section>}

      {page === 'Meu perfil' && <section className="panel data-panel"><div className="title"><h2>Seu perfil</h2><span>Discord · rating BR hvh</span></div>{user ? <><div className="profile-head">{avatarUrl(user) ? <img className="avatar" src={avatarUrl(user)} alt=""/> : <div className="avatar">{(user.globalName || user.username).slice(0,1).toUpperCase()}</div>}<div><h2>{profile?.name || user.globalName || user.username}</h2><p>SteamID64 deve ser vinculado pelo comando /steam no Discord.</p></div></div><div className="rating-cards">{['2v2', '5v5'].map(name => { const value = profile?.ratings?.[modeNames[name]] ?? { elo: 1000, wins: 0, losses: 0 }; return <article key={name}><span>{name}</span><strong>{value.elo}</strong><small>{value.wins}V · {value.losses}D</small></article> })}</div><MatchHistory profile={profile} onLoad={refreshProfile}/></> : <div className="empty-state"><h2>Entre com Discord para abrir seu perfil.</h2><a className="secondary-link" href="/auth/discord">Entrar com Discord</a></div>}</section>}
    </main>
    <footer><span>BR hvh · Feito para o competitivo brasileiro</span><span>Florianópolis · <a href="https://commons.wikimedia.org/wiki/File:P%C3%B4r-do-Sol_em_Santo_Antonio_de_Lisboa_-_Santa_Catarina_-_Brasil.jpg" target="_blank" rel="noreferrer">Foto: HelenCampos</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></span></footer>
  </div>
}

function MatchHistory({ profile, onLoad }) {
  useEffect(() => { if (!profile) onLoad() }, [profile, onLoad])
  const matches = profile?.matches ?? []
  if (!matches.length) return <div className="empty-state"><h2>Sem partidas registradas.</h2><p>Seu histórico aparece aqui depois da primeira partida concluída.</p></div>
  return <div className="table-wrap"><table><thead><tr><th>Resultado</th><th>Modo</th><th>Mapa</th><th>Placar</th></tr></thead><tbody>{matches.map(match => <tr key={`${match.mode}-${match.number}`}><td>{match.won ? 'Vitória' : 'Derrota'}</td><td>{match.mode}v{match.mode}</td><td>{match.map || '—'}</td><td>{match.score || '—'}</td></tr>)}</tbody></table></div>
}
