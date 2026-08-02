export default function Spinner({ label = 'Loading…', size = 22 }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-[#6B7788] text-sm">
      <span
        style={{ width: size, height: size, animation: 'mh-spin 0.8s linear infinite' }}
        className="inline-block rounded-full border-2 border-[#E4E0D8] border-t-[#C9A15A]"
      />
      {label}
    </div>
  );
}
