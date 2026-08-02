import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../config/api';
import PropertyCard from '../components/PropertyCard';
import SkeletonCard from '../components/SkeletonCard';
import ErrorState from '../components/ErrorState';

const TYPES = ['Apartment', 'Villa', 'Penthouse', 'Townhouse'];
const BEDS = ['0', '1', '2', '3', '4', '5'];

export default function Listings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [properties, setProperties] = useState([]);
  const [total, setTotal] = useState(0);

  const filters = {
    location: searchParams.get('location') || '',
    type: searchParams.get('type') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  };

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

  function load() {
    setStatus('loading');
    const params = new URLSearchParams();
    if (filters.location) params.set('location', filters.location);
    if (filters.type) params.set('type', filters.type);
    if (filters.bedrooms) params.set('bedrooms', filters.bedrooms);
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
    params.set('limit', '24');

    api
      .get(`/properties?${params.toString()}`)
      .then((data) => {
        setProperties(data.data);
        setTotal(data.total);
        setStatus('ready');
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Could not load properties, please try again');
        setStatus('error');
      });
  }

  useEffect(load, [searchParams]);

  return (
    <div className="max-w-[1340px] mx-auto px-4 sm:px-10 py-10">
      <h1 className="font-serif text-[28px] sm:text-[36px] text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
        Property listings
      </h1>
      <p className="mt-2.5 text-sm text-[#6B7788]">
        {status === 'ready' ? `${total} propert${total === 1 ? 'y' : 'ies'} found` : 'Searching…'}
      </p>

      <div className="mt-6 bg-white border border-[#E9E5DC] rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <select value={filters.location} onChange={(e) => updateFilter('location', e.target.value)} className="border border-[#E4E0D8] bg-[#FBFAF7] rounded-lg px-3 py-2.5 text-[13.5px] outline-none">
          <option value="">Any location</option>
          {['Dubai Marina', 'Palm Jumeirah', 'Downtown Dubai', 'Business Bay', 'Dubai Creek Harbour', 'Jumeirah Village Circle'].map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <select value={filters.type} onChange={(e) => updateFilter('type', e.target.value)} className="border border-[#E4E0D8] bg-[#FBFAF7] rounded-lg px-3 py-2.5 text-[13.5px] outline-none">
          <option value="">Any type</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select value={filters.bedrooms} onChange={(e) => updateFilter('bedrooms', e.target.value)} className="border border-[#E4E0D8] bg-[#FBFAF7] rounded-lg px-3 py-2.5 text-[13.5px] outline-none">
          <option value="">Any beds</option>
          {BEDS.map((b) => (
            <option key={b} value={b}>
              {b}+ bed
            </option>
          ))}
        </select>
        <select value={filters.maxPrice} onChange={(e) => updateFilter('maxPrice', e.target.value)} className="border border-[#E4E0D8] bg-[#FBFAF7] rounded-lg px-3 py-2.5 text-[13.5px] outline-none">
          <option value="">Any budget</option>
          <option value="1500000">Up to AED 1.5M</option>
          <option value="3000000">Up to AED 3M</option>
          <option value="10000000">Up to AED 10M</option>
        </select>
        <button onClick={() => setSearchParams({})} className="cursor-pointer bg-[#F2EFE8] border border-[#E4E0D8] text-[#4A5462] rounded-lg text-[13px] font-semibold hover:bg-[#E9E4DA] transition-colors">
          Reset
        </button>
      </div>

      {status === 'loading' && (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {status === 'error' && (
        <div className="mt-6">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {status === 'ready' && (
        <>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
          {properties.length === 0 && (
            <div className="mt-10 text-center py-14 px-5 border border-dashed border-[#DCD6CA] rounded-2xl">
              <div className="font-serif text-2xl text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
                No properties match those filters
              </div>
              <p className="mt-2.5 text-sm text-[#6B7788]">Try widening your budget or clearing the bedroom filter.</p>
              <button onClick={() => setSearchParams({})} className="mt-5 cursor-pointer bg-[#0B1B33] border-0 text-[#FBF9F5] px-6 py-3 rounded-lg text-[13.5px] font-semibold">
                Reset filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
