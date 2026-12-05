const modes = [['5v5', 'Mapas completos'], ['2v2', 'Wingman']]

export default function ModeSelector({ value, onChange, disabled }) {
  return <div className="mode-selector" role="group" aria-label="Modo de jogo">
    {modes.map(([mode, description]) => <button key={mode} type="button" disabled={disabled}
      aria-pressed={value === mode} onClick={() => onChange(mode)}>
      <strong>{mode}</strong><span>{description}</span>
    </button>)}
  </div>
}
