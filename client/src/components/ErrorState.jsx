export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="text-center py-10 px-5 border border-dashed border-[#DCD6CA] rounded-2xl">
      <p className="text-[#A03B26] font-semibold text-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 cursor-pointer bg-[#0B1B33] text-[#FBF9F5] text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-[#16294a] transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}
