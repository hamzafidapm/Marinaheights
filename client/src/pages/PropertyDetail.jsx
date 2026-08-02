import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, ApiError } from '../config/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import ErrorState from '../components/ErrorState';

function formatPrice(price) {
  return `AED ${Number(price).toLocaleString('en-US')}`;
}

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [property, setProperty] = useState(null);
  const [activeImg, setActiveImg] = useState(0);

  function load() {
    setStatus('loading');
    api
      .get(`/properties/${id}`)
      .then((data) => {
        setProperty(data.property);
        setStatus('ready');
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Could not load this property, please try again');
        setStatus('error');
      });
  }

  useEffect(load, [id]);

  function startBooking() {
    if (!user) {
      navigate('/login', { state: { from: `/properties/${id}/book` } });
      return;
    }
    navigate(`/properties/${id}/book`);
  }

  if (status === 'loading') return <Spinner label="Loading property…" />;
  if (status === 'error')
    return (
      <div className="max-w-2xl mx-auto px-5 py-16">
        <ErrorState message={error} onRetry={load} />
      </div>
    );

  const images = property.images?.length ? property.images : [null];

  return (
    <div className="max-w-[1340px] mx-auto px-4 sm:px-10 py-8">
      <Link to="/properties" className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#8A93A0]">
        ← Back to listings
      </Link>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div>
          <div
            className="relative aspect-16/10 rounded-2xl overflow-hidden bg-[#E7E3DA] bg-cover bg-center flex items-center justify-center"
            style={images[activeImg] ? { backgroundImage: `url(${images[activeImg]})` } : undefined}
          >
            {!images[activeImg] && <span className="font-mono text-[11px] text-[#98917F]">NO IMAGE</span>}
          </div>
          {images.length > 1 && (
            <div className="mt-2.5 grid grid-cols-4 gap-2.5">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`cursor-pointer aspect-4/3 rounded-lg border-2 bg-cover bg-center bg-[#E7E3DA] ${i === activeImg ? 'border-[#C9A15A]' : 'border-transparent'}`}
                  style={img ? { backgroundImage: `url(${img})` } : undefined}
                />
              ))}
            </div>
          )}

          <div className="mt-8">
            <div className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#B08D3F]">{property.location}</div>
            <h1 className="mt-3 font-serif text-[28px] sm:text-[36px] leading-tight text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
              {property.title}
            </h1>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {[
                ['Type', property.type],
                ['Bedrooms', property.bedrooms],
                ['Bathrooms', property.bathrooms],
                ['Sqft', property.sqft?.toLocaleString()],
              ].map(([l, v]) => (
                <div key={l} className="border border-[#E4E0D8] bg-white rounded-[10px] px-4 py-2.5">
                  <div className="font-mono text-[8.5px] tracking-[0.16em] uppercase text-[#8A93A0]">{l}</div>
                  <div className="text-[15px] font-bold text-[#0B1B33] mt-1">{v}</div>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[15px] leading-relaxed text-[#4A5462] max-w-[70ch]">{property.description}</p>
          </div>

          {property.tourUrl && (
            <div className="mt-8 rounded-2xl overflow-hidden border border-[#E9E5DC]">
              <div className="px-4 py-3.5 bg-[#0B1B33] flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9A15A]">Virtual tour</span>
              </div>
              <a
                href={property.tourUrl}
                target="_blank"
                rel="noreferrer"
                className="relative aspect-16/9 bg-[#DEDAD1] flex flex-col items-center justify-center gap-4"
              >
                <div className="w-16 h-16 rounded-full bg-[#0B1B33] text-[#C9A15A] flex items-center justify-center text-xl">▶</div>
                <div className="font-mono text-[10.5px] tracking-[0.12em] text-center text-[#5A6473] max-w-xs">Open the 360° virtual tour</div>
              </a>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-22">
          <div className="bg-white border border-[#E9E5DC] rounded-2xl p-6 shadow-[0_24px_50px_-34px_rgba(11,27,51,0.4)]">
            <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-[#8A93A0]">Asking price</div>
            <div className="font-serif text-[32px] text-[#0B1B33] mt-2" style={{ fontFamily: 'var(--font-display)' }}>
              {formatPrice(property.price)}
            </div>
            {property.agent && (
              <div className="mt-5 pt-5 border-t border-[#F0ECE4] flex items-center gap-3">
                <div className="w-10.5 h-10.5 rounded-full bg-[#0B1B33] text-[#C9A15A] flex items-center justify-center font-bold text-sm">
                  {property.agent.name
                    ?.split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0B1B33]">{property.agent.name}</div>
                  <div className="font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#8A93A0] mt-0.5">{property.agent.phone}</div>
                </div>
              </div>
            )}
            <button
              onClick={startBooking}
              className="cursor-pointer w-full mt-5 bg-[#C9A15A] border-0 text-[#0B1B33] py-4 rounded-[11px] text-sm font-bold hover:bg-[#DFBC77] transition-colors"
            >
              Book a viewing
            </button>
            <div className="mt-4 p-3.5 bg-[#FAF7F0] border border-[#EEE7D8] rounded-[10px] text-[11.5px] leading-relaxed text-[#7A7364]">
              Viewings can be booked from tomorrow onwards. The agent confirms every request.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
