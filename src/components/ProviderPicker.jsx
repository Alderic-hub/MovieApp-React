import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PROVIDERS, findProvider } from '../constants/providers';

// Underlined provider name with a dropdown, used inside a row heading:
// "Movies on [Netflix v]".
export default function ProviderPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = findProvider(value);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <span className="provider-picker" ref={ref}>
      <button
        type="button"
        className="provider-picker-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span>{current?.name}</span>
        <ChevronDown size={15} />
      </button>

      {open && (
        <ul className="provider-picker-menu" role="listbox">
          {PROVIDERS.map((p) => (
            <li key={p.id} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={p.id === value}
                className={p.id === value ? 'selected' : ''}
                onClick={() => {
                  onChange(p.id);
                  setOpen(false);
                }}
              >
                {p.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
