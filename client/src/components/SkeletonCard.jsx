export default function SkeletonCard() {
  return (
    <div className="bg-white border border-[#E9E5DC] rounded-2xl overflow-hidden">
      <div className="aspect-4/3 skeleton-shimmer" />
      <div className="p-4.5 flex flex-col gap-2.5">
        <div className="h-2.5 w-[38%] rounded skeleton-shimmer" />
        <div className="h-4 w-[78%] rounded skeleton-shimmer" />
        <div className="h-3 w-[56%] rounded skeleton-shimmer" />
      </div>
    </div>
  );
}
