import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, ApiError } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      const dest = location.state?.from || (user.role === 'AGENT' ? '/agent' : '/dashboard');
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not log in, please try again');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <div className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#B08D3F]">Welcome back</div>
      <h1 className="mt-3 font-serif text-[32px] text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
        Log in to Marina Heights
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <div>
          <label className="block text-[11px] font-mono tracking-[0.14em] uppercase text-[#8A93A0] mb-1.5">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-[#E4E0D8] rounded-[10px] px-3.5 py-3 text-[15px] outline-none focus:border-[#C9A15A]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-mono tracking-[0.14em] uppercase text-[#8A93A0] mb-1.5">Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-[#E4E0D8] rounded-[10px] px-3.5 py-3 text-[15px] outline-none focus:border-[#C9A15A]"
          />
        </div>

        {error && (
          <div
            style={{ animation: 'mh-fade-up 0.3s ease both' }}
            className="text-[#A03B26] text-sm font-medium bg-[#A03B26]/8 border border-[#A03B26]/25 rounded-lg px-3.5 py-2.5"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="cursor-pointer mt-2 bg-[#C9A15A] disabled:opacity-60 disabled:cursor-not-allowed border-0 text-[#0B1B33] py-3.5 rounded-[11px] text-[14px] font-bold hover:bg-[#DFBC77] transition-colors"
        >
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#6B7788]">
        Don't have an account?{' '}
        <Link to="/signup" className="text-[#B08D3F] font-semibold">
          Sign up
        </Link>
      </p>
    </div>
  );
}
