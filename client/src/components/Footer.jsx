import { Link } from 'react-router-dom';
import { getFeedbackPageUrl } from '../api/client';

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-sand bg-sand/50 text-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-editorial text-base font-bold text-burgundy">Threadly</span>
          <span className="text-ink/75">Intentional community discussions on the MERN stack.</span>
        </div>
        <div className="flex items-center gap-4 font-medium text-burgundy">
          <Link to="/" className="hover:underline">
            Home
          </Link>
          <Link to="/submit" className="hover:underline">
            Create Post
          </Link>
          <Link to="/dashboard" className="hover:underline">
            Dashboard
          </Link>
          <a href={getFeedbackPageUrl()} target="_blank" rel="noopener noreferrer" className="hover:underline">
            Feedback
          </a>
        </div>
      </div>
    </footer>
  );
}
