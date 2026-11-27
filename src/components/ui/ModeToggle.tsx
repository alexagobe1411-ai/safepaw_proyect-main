import { Bot, Hand } from 'lucide-react';
import type { ControlMode } from '@/lib/safepaw';

interface ModeToggleProps {
  mode: ControlMode;
  onChange: (mode: ControlMode) => void;
  disabled?: boolean;
}

const OPTIONS: { value: ControlMode; label: string; Icon: typeof Bot }[] = [
  { value: 'auto', label: 'Automático', Icon: Bot },
  { value: 'manual', label: 'Manual', Icon: Hand },
];

export default function ModeToggle({ mode, onChange, disabled = false }: ModeToggleProps) {
  return (
    <div role="radiogroup" aria-label="Modo de control" className="segmented">
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(value)}
            className={`segmented__option${active ? ' segmented__option--active' : ''}`}
          >
            <Icon className="icon icon--md" aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
