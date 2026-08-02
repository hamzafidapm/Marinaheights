import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, ApiError } from '../config/api';
import Spinner from '../components/Spinner';
import ErrorState from '../components/ErrorState';

function formatPrice(price) {
  return `AED ${Number(price).toLocaleString('en-US')}`;
}

export default function BookingFlow() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [property, setProperty] = useState(null);
  const [availability, setAvailability] = useState([]);

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  function load() {
    setStatus('loading');
    api
      .get(`/properties/${id}`)
      .then(async (data) => {
        setProperty(data.property);
        const avail = await api.get(`/availability/${data.property.agentId}`);
        setAvailability(avail.availability.filter((d) => d.timeSlots.length > 0));
        setStatus('ready');
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Could not load booking availability, please try again');
        setStatus('error');
      });
  }

  useEffect(load, [id]);

  async function handleConfirm() {
    setSubmitError('');
    setSubmitting(true);
    try {
      const data = await api.post('/bookings', {
        propertyId: id,
        date: selectedDate,
        timeSlot: selectedSlot,
      });
      setConfirmed(data.booking);
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Could not create the booking, please try again');
    } finally {
      setSubmitting(false);
    }
  }

  if (status === 'loading') return <Spinner label="Loading availability…" />;
  if (status === 'error')
    return (
      <div className="max-w-2xl mx-auto px-5 py-16">
        <ErrorState message={error} onRetry={load} />
      </div>
    );

  if (confirmed) {
    return (
      <div className="max-w-lg mx-auto px-5 py-20 text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-[#2F7D5B]/10 border border-[#2F7D5B]/30 flex items-center justify-center text-[#2F7D5B] text-3xl">
          ✓
        </div>
        <h1 className="mt-6 font-serif text-[28px] text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
          Booking request sent
        </h1>
        <p className="mt-3 text-sm text-[#6B7788]">
          {property.title} · {confirmed.date} at {confirmed.timeSlot}. The agent will confirm shortly — you can track status from your dashboard.
        </p>
        <div className="mt-8 flex gap-3 justify-center">
          <Link to="/dashboard" className="cursor-pointer bg-[#0B1B33] text-[#FBF9F5] px-5 py-3 rounded-lg text-sm font-semibold">
            Go to my bookings
          </Link>
          <Link to="/properties" className="cursor-pointer border border-[#DDD7CB] text-[#0B1B33] px-5 py-3 rounded-lg text-sm font-semibold">
            Browse more
          </Link>
        </div>
      </div>
    );
  }

  const slotsForDate = availability.find((d) => d.date === selectedDate)?.timeSlots || [];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-10 py-10">
      <h1 className="font-serif text-[26px] sm:text-[32px] text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
        Book a viewing
      </h1>
      <p className="mt-2 text-sm text-[#6B7788]">
        {property.title} · {formatPrice(property.price)}
      </p>

      {availability.length === 0 ? (
        <div className="mt-8">
          <ErrorState message="This agent has no open availability right now. Please check back soon." />
        </div>
      ) : (
        <div className="mt-8 bg-white border border-[#E9E5DC] rounded-2xl p-6 sm:p-8">
          <div className="text-[13px] font-semibold text-[#0B1B33] mb-3">1. Choose a date</div>
          <div className="flex flex-wrap gap-2">
            {availability.map((d) => (
              <button
                key={d.date}
                onClick={() => {
                  setSelectedDate(d.date);
                  setSelectedSlot(null);
                }}
                className={`cursor-pointer px-4 py-2.5 rounded-lg text-[13px] font-semibold border transition-colors ${
                  selectedDate === d.date ? 'bg-[#0B1B33] border-[#0B1B33] text-[#FBF9F5]' : 'bg-white border-[#E4E0D8] text-[#4A5462]'
                }`}
              >
                {d.date}
              </button>
            ))}
          </div>

          {selectedDate && (
            <>
              <div className="text-[13px] font-semibold text-[#0B1B33] mt-6 mb-3">2. Choose a time</div>
              <div className="flex flex-wrap gap-2">
                {slotsForDate.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`cursor-pointer px-4 py-2.5 rounded-lg text-[13px] font-semibold border transition-colors ${
                      selectedSlot === slot ? 'bg-[#C9A15A] border-[#C9A15A] text-[#0B1B33]' : 'bg-white border-[#E4E0D8] text-[#4A5462]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </>
          )}

          {submitError && (
            <div
              style={{ animation: 'mh-fade-up 0.3s ease both' }}
              className="mt-6 text-[#A03B26] text-sm font-medium bg-[#A03B26]/8 border border-[#A03B26]/25 rounded-lg px-3.5 py-2.5"
            >
              {submitError}
            </div>
          )}

          <button
            onClick={handleConfirm}
            disabled={!selectedDate || !selectedSlot || submitting}
            className="cursor-pointer w-full mt-7 bg-[#C9A15A] disabled:opacity-50 disabled:cursor-not-allowed border-0 text-[#0B1B33] py-4 rounded-[11px] text-sm font-bold hover:bg-[#DFBC77] transition-colors"
          >
            {submitting ? 'Confirming…' : 'Confirm booking request'}
          </button>
        </div>
      )}
    </div>
  );
}
