export default function Badge({ children, variant = 'dusty', className = '' }) {
  const styles = {
    dusty: 'bg-dusty text-ink border border-burgundy/20',
    sand: 'bg-sand text-ink border border-ink/15',
    burgundy: 'bg-burgundy text-creme border border-burgundy',
    removed: 'bg-burgundy/15 text-burgundy border border-burgundy/40 font-semibold',
    outline: 'bg-creme text-burgundy border border-burgundy/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide ${
        styles[variant] || styles.dusty
      } ${className}`}
    >
      {children}
    </span>
  );
}
