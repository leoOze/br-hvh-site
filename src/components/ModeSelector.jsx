const modes = [
  { id: '5v5', label: '5v5', description: 'Mapas completos', players: 10 },
  { id: '2v2', label: '2v2', description: 'Wingman', players: 4 },
]

export default function ModeSelector({ value, onChange }) {
  return <div className="mode-selector" role="group" aria-label="Modo de jogo">
    {modes.map(mode => <button key={mode.id} type="button"
      aria-pressed={value === mode.id} className={value === mode.id ? 'mode-option selected' : 'mode-option'}
      onClick={() => onChange(mode.id)}>
      <span className="mode-symbol" aria-hidden="true">{mode.id === '5v5' ? '▥' : '⌖'}</span>
      <strong>{mode.label}</strong><span>{mode.description}</span><small>{mode.players} jogadores · competitivo</small>
    </button>)}
  </div>
}
