import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-5 py-24 text-center">
      <h1 className="font-serif text-3xl text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
        Page not found
      </h1>
      <Link to="/" className="mt-6 inline-block cursor-pointer bg-[#0B1B33] text-[#FBF9F5] px-6 py-3 rounded-lg text-sm font-semibold">
        Back to home
      </Link>
    </div>
  );
}
