import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, ApiError } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'CUSTOMER' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await signup(form);
      navigate(user.role === 'AGENT' ? '/agent' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create your account, please try again');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <div className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#B08D3F]">Get started</div>
      <h1 className="mt-3 font-serif text-[32px] text-[#0B1B33]" style={{ fontFamily: 'var(--font-display)' }}>
        Create your account
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <div>
          <label className="block text-[11px] font-mono tracking-[0.14em] uppercase text-[#8A93A0] mb-1.5">Full name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-[#E4E0D8] rounded-[10px] px-3.5 py-3 text-[15px] outline-none focus:border-[#C9A15A]"
          />
        </div>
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
          <label className="block text-[11px] font-mono tracking-[0.14em] uppercase text-[#8A93A0] mb-1.5">Phone</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+971 5X XXX XXXX"
            className="w-full border border-[#E4E0D8] rounded-[10px] px-3.5 py-3 text-[15px] outline-none focus:border-[#C9A15A]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-mono tracking-[0.14em] uppercase text-[#8A93A0] mb-1.5">Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-[#E4E0D8] rounded-[10px] px-3.5 py-3 text-[15px] outline-none focus:border-[#C9A15A]"
          />
          <p className="mt-1 text-[11px] text-[#8A93A0]">At least 8 characters.</p>
        </div>
        <div>
          <label className="block text-[11px] font-mono tracking-[0.14em] uppercase text-[#8A93A0] mb-1.5">I am a</label>
          <div className="flex gap-2">
            {['CUSTOMER', 'AGENT'].map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setForm({ ...form, role: r })}
                className={`flex-1 cursor-pointer py-2.5 rounded-[10px] text-[13px] font-semibold border transition-colors ${
                  form.role === r ? 'bg-[#0B1B33] border-[#0B1B33] text-[#FBF9F5]' : 'bg-white border-[#E4E0D8] text-[#4A5462]'
                }`}
              >
                {r === 'CUSTOMER' ? 'Customer' : 'Agent'}
              </button>
            ))}
          </div>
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
          {submitting ? 'Creating account…' : 'Sign up'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#6B7788]">
        Already have an account?{' '}
        <Link to="/login" className="text-[#B08D3F] font-semibold">
          Log in
        </Link>
      </p>
    </div>
  );
}
