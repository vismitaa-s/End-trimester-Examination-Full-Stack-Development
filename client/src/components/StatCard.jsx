export default function StatCard({ label, value, subtitle, icon: Icon }) {
  return (
    <div className="bg-sand/85 border border-sand rounded-2xl p-5 shadow-soft flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-burgundy/85">{label}</p>
        <p className="font-display text-3xl font-bold text-burgundy mt-1">{value}</p>
        {subtitle && <p className="text-xs text-ink/75 mt-1">{subtitle}</p>}
      </div>
      {Icon && (
        <div className="p-2.5 rounded-full bg-creme text-burgundy border border-sand">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
