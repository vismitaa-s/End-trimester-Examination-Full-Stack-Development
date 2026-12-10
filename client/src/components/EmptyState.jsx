import { MessageSquare } from 'lucide-react';

export default function EmptyState({
  title = 'Nothing here yet',
  description = 'Check back soon or start a new conversation.',
  action = null,
  icon: Icon = MessageSquare,
}) {
  return (
    <section className="bg-sand/70 border border-sand rounded-2xl p-8 text-center shadow-soft">
      <div className="mx-auto w-12 h-12 rounded-full bg-dusty/60 text-burgundy flex items-center justify-center mb-3">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="font-editorial text-lg font-semibold text-burgundy mb-1">{title}</h3>
      <p className="text-sm text-ink/80 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </section>
  );
}
