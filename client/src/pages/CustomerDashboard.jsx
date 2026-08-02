import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../config/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import ErrorState from '../components/ErrorState';

const STATUS_STYLE = {
  PENDING: 'bg-[#C9A15A]/15 text-[#8A6A2C] border-[#C9A15A]/40',
  CONFIRMED: 'bg-[#2F7D5B]/12 text-[#2F7D5B] border-[#2F7D5B]/35',
  CANCELLED: 'bg-[#A03B26]/10 text-[#A03B26] border-[#A03B26]/30',
  COMPLETED: 'bg-[#0B1B33]/8 text-[#0B1B33] border-[#0B1B33]/20',
};

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [bookings, setBookings] = useState([]);

  function load() {
    setStatus('loading');
    api
      .get('/bookings/my')
      .then((data) => {
        setBookings(data.data);
        setStatus('ready');
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Could not load your bookings, please try again');
        setStatus('error');
      });
  }

  useEffect(load, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-10 py-10">
      <div className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#B08D3F]">My account</div>
      <h1 className="mt-3 font-serif text-[28px] sm:text-[32px] text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
        Welcome back, {user?.name?.split(' ')[0]}
      </h1>

      {status === 'loading' && <Spinner label="Loading your bookings…" />}
      {status === 'error' && (
        <div className="mt-8">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {status === 'ready' && (
        <div className="mt-8">
          {bookings.length === 0 ? (
            <div className="text-center py-14 px-5 border border-dashed border-[#DCD6CA] rounded-2xl">
              <p className="text-sm text-[#6B7788]">You haven't booked any viewings yet.</p>
              <Link to="/properties" className="mt-5 inline-block cursor-pointer bg-[#0B1B33] text-[#FBF9F5] px-6 py-3 rounded-lg text-[13.5px] font-semibold">
                Browse properties
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {bookings.map((b) => (
                <div key={b.id} className="bg-white border border-[#E9E5DC] rounded-2xl p-5 flex flex-wrap items-center gap-4 justify-between">
                  <div>
                    <div className="font-serif text-lg text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
                      {b.property?.title}
                    </div>
                    <div className="text-[12.5px] text-[#6B7788] mt-1">{b.property?.location}</div>
                    <div className="text-[13px] text-[#0B1B33] mt-2 font-semibold">
                      {b.date} · {b.timeSlot}
                    </div>
                    {b.agent && <div className="text-[11.5px] text-[#8A93A0] mt-1">Agent: {b.agent.name} · {b.agent.phone}</div>}
                  </div>
                  <span className={`text-[11px] font-bold uppercase tracking-wide px-3 py-1.5 rounded-full border ${STATUS_STYLE[b.status] || ''}`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
