import { useEffect, useState } from 'react';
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

function formatPrice(price) {
  return `AED ${Number(price).toLocaleString('en-US')}`;
}

export default function AgentDashboard() {
  const { user } = useAuth();

  const [bookingsStatus, setBookingsStatus] = useState('loading');
  const [bookingsError, setBookingsError] = useState('');
  const [bookings, setBookings] = useState([]);

  const [listingsStatus, setListingsStatus] = useState('loading');
  const [listingsError, setListingsError] = useState('');
  const [listings, setListings] = useState([]);

  function loadBookings() {
    setBookingsStatus('loading');
    api
      .get('/bookings/agent')
      .then((data) => {
        setBookings(data.data);
        setBookingsStatus('ready');
      })
      .catch((err) => {
        setBookingsError(err instanceof ApiError ? err.message : 'Could not load bookings, please try again');
        setBookingsStatus('error');
      });
  }

  function loadListings() {
    setListingsStatus('loading');
    api
      .get('/properties?limit=100')
      .then((data) => {
        setListings(data.data.filter((p) => p.agentId === user.id));
        setListingsStatus('ready');
      })
      .catch((err) => {
        setListingsError(err instanceof ApiError ? err.message : 'Could not load your listings, please try again');
        setListingsStatus('error');
      });
  }

  useEffect(() => {
    loadBookings();
    loadListings();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-10 py-10">
      <div className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#B08D3F]">Agent workspace</div>
      <h1 className="mt-3 font-serif text-[28px] sm:text-[32px] text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
        {user?.name}
      </h1>

      <div className="mt-10">
        <h2 className="text-[15px] font-bold text-[#0B1B33] mb-4">Incoming bookings</h2>
        {bookingsStatus === 'loading' && <Spinner label="Loading bookings…" />}
        {bookingsStatus === 'error' && <ErrorState message={bookingsError} onRetry={loadBookings} />}
        {bookingsStatus === 'ready' &&
          (bookings.length === 0 ? (
            <p className="text-sm text-[#6B7788]">No bookings yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {bookings.map((b) => (
                <div key={b.id} className="bg-white border border-[#E9E5DC] rounded-2xl p-5 flex flex-wrap items-center gap-4 justify-between">
                  <div>
                    <div className="font-serif text-lg text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
                      {b.property?.title}
                    </div>
                    <div className="text-[13px] text-[#0B1B33] mt-2 font-semibold">
                      {b.date} · {b.timeSlot}
                    </div>
                    {b.customer && (
                      <div className="text-[11.5px] text-[#8A93A0] mt-1">
                        {b.customer.name} · {b.customer.email} {b.customer.phone ? `· ${b.customer.phone}` : ''}
                      </div>
                    )}
                  </div>
                  <span className={`text-[11px] font-bold uppercase tracking-wide px-3 py-1.5 rounded-full border ${STATUS_STYLE[b.status] || ''}`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          ))}
      </div>

      <div className="mt-12">
        <h2 className="text-[15px] font-bold text-[#0B1B33] mb-4">My listings</h2>
        {listingsStatus === 'loading' && <Spinner label="Loading listings…" />}
        {listingsStatus === 'error' && <ErrorState message={listingsError} onRetry={loadListings} />}
        {listingsStatus === 'ready' &&
          (listings.length === 0 ? (
            <p className="text-sm text-[#6B7788]">You have no listings yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {listings.map((p) => (
                <div key={p.id} className="bg-white border border-[#E9E5DC] rounded-xl p-4">
                  <div className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#8A93A0]">{p.location}</div>
                  <div className="font-serif text-base text-[#0B1B33] mt-1.5" style={{ fontFamily: 'var(--font-display)' }}>
                    {p.title}
                  </div>
                  <div className="text-sm font-bold text-[#0B1B33] mt-2">{formatPrice(p.price)}</div>
                </div>
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
