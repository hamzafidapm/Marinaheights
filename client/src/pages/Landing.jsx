import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../config/api';
import PropertyCard from '../components/PropertyCard';
import SkeletonCard from '../components/SkeletonCard';
import ErrorState from '../components/ErrorState';

export default function Landing() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [q, setQ] = useState('');

  function load() {
    setStatus('loading');
    api
      .get('/properties?limit=3')
      .then((data) => {
        setFeatured(data.data);
        setStatus('ready');
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Could not load properties, please try again');
        setStatus('error');
      });
  }

  useEffect(load, []);

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/properties${q ? `?location=${encodeURIComponent(q)}` : ''}`);
  }

  return (
    <div>
      <div className="relative bg-[#0B1B33] overflow-hidden px-4 sm:px-10 py-14 sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_78%_12%,rgba(201,161,90,0.20),transparent_62%)]" />
        <div className="relative max-w-[1340px] mx-auto text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 border border-[#C9A15A]/40 rounded-full mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A15A]" />
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#D9C79B]">Dubai · RERA licensed</span>
          </div>
          <h1 className="font-serif font-medium text-[34px] sm:text-[56px] leading-[1.1] text-[#FBF9F5]" style={{ fontFamily: 'var(--font-display)' }}>
            Book your Dubai property viewing,
            <br />
            <em className="italic text-[#C9A15A]">virtual or in person.</em>
          </h1>
          <p className="mt-4 max-w-xl mx-auto sm:mx-0 text-[15px] sm:text-base leading-relaxed text-[#B6C6D8] font-light">
            Real availability from licensed agents. Instant booking, no back-and-forth calls.
          </p>

          <form onSubmit={handleSearch} className="mt-8 max-w-2xl mx-auto sm:mx-0 flex gap-2.5">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search Dubai Marina, villa…"
              aria-label="Search properties"
              className="flex-1 min-w-0 min-h-13 border border-white/16 bg-[#FBF9F5]/97 rounded-xl px-4 text-base text-[#0E1A2B] outline-none focus:border-[#C9A15A]"
            />
            <button type="submit" className="shrink-0 cursor-pointer min-w-13 min-h-13 rounded-xl border-0 bg-[#C9A15A] text-[#0B1B33] text-lg font-extrabold px-4 hover:bg-[#DFBC77] transition-colors">
              →
            </button>
          </form>

          <div className="mt-9 grid grid-cols-3 gap-6 max-w-md mx-auto sm:mx-0">
            {[
              ['1,240+', 'Viewings booked'],
              ['4.9★', 'Agent rating'],
              ['6', 'Dubai areas'],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="font-serif text-2xl text-[#FBF9F5]" style={{ fontFamily: 'var(--font-display)' }}>
                  {n}
                </div>
                <div className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#7D8FA5] mt-2">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-10 py-12 sm:py-16 max-w-[1340px] mx-auto">
        <div className="flex items-end justify-between gap-4 flex-wrap mb-7">
          <div>
            <div className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-[#B08D3F]">Handpicked</div>
            <h2 className="mt-3 font-serif text-[26px] sm:text-[32px] text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
              Featured listings
            </h2>
          </div>
          <button onClick={() => navigate('/properties')} className="cursor-pointer text-[13px] font-semibold text-[#B08D3F] border-b border-[#B08D3F]/40 pb-0.5">
            View all
          </button>
        </div>

        {status === 'loading' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}
        {status === 'error' && <ErrorState message={error} onRetry={load} />}
        {status === 'ready' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
