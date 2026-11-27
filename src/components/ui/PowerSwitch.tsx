interface PowerSwitchProps {
  on: boolean;
  onChange: (on: boolean) => void;
  disabled?: boolean;
  label: string;
}

export default function PowerSwitch({ on, onChange, disabled = false, label }: PowerSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`power-switch${on ? ' power-switch--on' : ''}`}
    >
      <span className="power-switch__knob" />
    </button>
  );
}
