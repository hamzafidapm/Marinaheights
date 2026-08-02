import { Link } from 'react-router-dom';

function formatPrice(price) {
  return `AED ${Number(price).toLocaleString('en-US')}`;
}

export default function PropertyCard({ property }) {
  const img = property.images?.[0];
  return (
    <Link
      to={`/properties/${property.id}`}
      className="block bg-white border border-[#E9E5DC] rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_26px_50px_-26px_rgba(11,27,51,0.42)] animate-fade-up"
    >
      <div className="relative aspect-4/3 bg-[#E7E3DA] bg-cover bg-center flex items-center justify-center" style={img ? { backgroundImage: `url(${img})` } : undefined}>
        {!img && <span className="font-mono text-[10px] tracking-wide text-[#98917F]">NO IMAGE</span>}
        <div className="absolute top-3 left-3 bg-[#0B1B33]/90 text-[#E8D6AC] text-[9px] font-mono tracking-[0.14em] uppercase px-2.5 py-1 rounded-md">
          {property.type}
        </div>
      </div>
      <div className="p-4.5 px-[18px] pb-5 pt-[18px]">
        <div className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#8A93A0]">{property.location}</div>
        <div className="font-serif text-[20px] text-[#0B1B33] mt-2 leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
          {property.title}
        </div>
        <div className="mt-3 text-[12.5px] text-[#6B7788]">
          {property.bedrooms} bed · {property.bathrooms} bath · {property.sqft?.toLocaleString()} sqft
        </div>
        <div className="mt-3.5 pt-3.5 border-t border-[#F0ECE4] flex items-center justify-between gap-2.5">
          <span className="text-[16px] font-bold text-[#0B1B33]">{formatPrice(property.price)}</span>
          <span className="text-[12px] font-bold text-[#B08D3F]">View details</span>
        </div>
      </div>
    </Link>
  );
}
