import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="bg-sand/80 border border-sand rounded-2xl p-8 text-center shadow-soft space-y-4">
      <p className="font-editorial text-5xl font-bold text-burgundy">404</p>
      <h1 className="font-editorial text-2xl font-bold text-burgundy">Thread Not Found</h1>
      <p className="text-sm text-ink/80 max-w-md mx-auto">
        The page or discussion you’re looking for may have moved or been deleted.
      </p>
      <Link
        to="/"
        className="inline-flex px-5 py-2.5 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider hover:bg-burgundy/90"
      >
        Return Home
      </Link>
    </section>
  );
}
