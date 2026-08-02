import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isLanding = location.pathname === '/';

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Listings', to: '/properties' },
    ...(user?.role === 'AGENT' ? [{ label: 'Agent Dashboard', to: '/agent' }] : []),
    ...(user?.role === 'CUSTOMER' ? [{ label: 'My Bookings', to: '/dashboard' }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0B1B33]/97 backdrop-blur-md border-b border-[#C9A15A]/20">
      <nav className="max-w-[1340px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-3.5">
        {!isLanding && (
          <button
            onClick={() => navigate(-1)}
            title="Go back"
            className="cursor-pointer shrink-0 w-8.5 h-8.5 rounded-[10px] border border-white/18 bg-transparent text-[#E7EDF5] flex items-center justify-center hover:border-[#C9A15A] hover:text-[#C9A15A] transition-colors"
          >
            ←
          </button>
        )}
        <Link to="/" className="flex items-center gap-2.5 mr-auto">
          <div className="w-[30px] h-[30px] border border-[#C9A15A] flex items-center justify-center text-[#C9A15A] font-serif text-[15px] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
            M
          </div>
          <div className="leading-tight">
            <div className="font-serif text-[17px] text-[#FBF9F5]" style={{ fontFamily: 'var(--font-display)' }}>
              Marina Heights
            </div>
            <div className="font-mono text-[8.5px] tracking-[0.24em] uppercase text-[#8B9BB0] mt-0.5">Dubai · Real Estate</div>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {navItems.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`text-[13.5px] font-medium pb-1 border-b-[1.5px] transition-colors ${
                location.pathname === n.to ? 'text-[#C9A15A] border-[#C9A15A]' : 'text-[#E7EDF5] border-transparent hover:text-[#C9A15A]'
              }`}
            >
              {n.label}
            </Link>
          ))}
        </div>

        {!user ? (
          <div className="hidden md:flex items-center gap-2.5">
            <Link to="/login" className="cursor-pointer bg-transparent border border-white/22 text-[#E7EDF5] px-3.5 py-2 rounded-[9px] text-[12.5px] font-semibold hover:border-[#C9A15A] hover:text-[#C9A15A] transition-colors">
              Log in
            </Link>
            <Link to="/signup" className="cursor-pointer bg-[#C9A15A] border border-[#C9A15A] text-[#0B1B33] px-4 py-2 rounded-[9px] text-[12.5px] font-bold hover:bg-[#DFBC77] transition-colors">
              Sign up
            </Link>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#C9A15A] text-[#0B1B33] flex items-center justify-center text-xs font-extrabold">
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div className="leading-tight">
                <div className="text-[12.5px] font-semibold text-[#F2F5F9]">{user.name?.split(' ')[0]}</div>
                <div className="font-mono text-[8.5px] tracking-[0.16em] uppercase text-[#C9A15A]">{user.role}</div>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="cursor-pointer bg-transparent border border-white/14 text-[#9FB2C8] px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold hover:border-[#E2725B] hover:text-[#E2725B] transition-colors"
            >
              Sign out
            </button>
          </div>
        )}

        {/* Mobile nav */}
        <div className="md:hidden flex items-center gap-2">
          {navItems.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`text-[11.5px] font-semibold ${location.pathname === n.to ? 'text-[#C9A15A]' : 'text-[#E7EDF5]'}`}
            >
              {n.label}
            </Link>
          ))}
          {!user ? (
            <Link to="/login" className="text-[11.5px] font-semibold text-[#C9A15A]">
              Log in
            </Link>
          ) : (
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="text-[11.5px] font-semibold text-[#E2725B]"
            >
              Sign out
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
