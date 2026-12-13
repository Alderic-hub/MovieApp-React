// Movies | Shows switch used on the filter and provider pages.
export default function TypeToggle({ value, onChange }) {
  return (
    <div className="type-toggle" role="group" aria-label="Show">
      {[
        ['movie', 'Movies'],
        ['tv', 'Shows'],
      ].map(([type, label]) => (
        <button
          key={type}
          type="button"
          className={value === type ? 'active' : ''}
          aria-pressed={value === type}
          onClick={() => onChange(type)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
