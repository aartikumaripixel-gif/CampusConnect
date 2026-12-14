const SIZE_MAP = {
  sm: 'h-4 w-4 border-2',
  md: 'h-7 w-7 border-[3px]',
  lg: 'h-10 w-10 border-4',
};

const Spinner = ({ size = 'md', fullScreen = false, label = '', className = '' }) => {
  const circle = (
    <span
      role="status"
      aria-label={label || 'Loading'}
      className={`inline-block animate-spin rounded-full border-blue-600 border-t-transparent ${
        SIZE_MAP[size] || SIZE_MAP.md
      } ${className}`}
    />
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50">
        {circle}
        {label && <p className="text-sm font-medium text-slate-600">{label}</p>}
      </div>
    );
  }

  return circle;
};

export default Spinner;
