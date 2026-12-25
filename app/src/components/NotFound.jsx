import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto bg-surface-container-lowest ghost-border rounded-2xl p-8 text-center">
      <span aria-hidden="true" className="material-symbols-outlined text-4xl text-primary mb-2">explore_off</span>
      <h2 className="text-2xl font-extrabold font-headline text-on-surface">Page not found</h2>
      <p className="text-sm text-on-surface-variant mt-2 mb-5">
        There is nothing at this address. Your progress is untouched.
      </p>
      <Link
        to="/"
        className="inline-block px-5 py-2.5 rounded-lg text-sm font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
