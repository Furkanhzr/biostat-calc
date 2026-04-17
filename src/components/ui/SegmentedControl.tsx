export interface SegmentedControlOption<T extends string> {
  label: string;
  value: T;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  fullWidth?: boolean;
}

export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  fullWidth = false,
}: SegmentedControlProps<T>) => {
  return (
    <div
      style={{
        display: fullWidth ? 'flex' : 'inline-flex',
        flexWrap: 'wrap',
        background: 'var(--color-bg-hover)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-1)',
        border: '1px solid var(--color-border)',
        width: fullWidth ? '100%' : 'auto',
        position: 'relative',
        gap: '4px',
        boxSizing: 'border-box'
      }}
    >
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            onClick={(e) => {
              e.preventDefault();
              onChange(option.value);
            }}
            style={{
              flex: fullWidth ? '1 1 auto' : 'none',
              minWidth: fullWidth ? '120px' : 'auto',
              padding: 'var(--space-2) var(--space-5)',
              border: isActive ? '1px solid rgba(0,0,0,0.05)' : '1px solid transparent',
              background: isActive ? 'var(--color-primary)' : 'transparent',
              color: isActive ? 'white' : 'var(--color-text-muted)',
              borderRadius: 'var(--radius-md)',
              boxShadow: isActive ? '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)' : 'none',
              cursor: 'pointer',
              fontWeight: isActive ? 600 : 500,
              fontSize: 'var(--font-size-sm)',
              textAlign: 'center',
              userSelect: 'none',
              position: 'relative',
              zIndex: isActive ? 2 : 1,
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
