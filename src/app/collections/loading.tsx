export default function CollectionsLoading() {
  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10">
      <div className="h-10 w-64 rounded-full bg-[#FFE0E6] relative overflow-hidden mb-8">
        <div className="absolute inset-0 lxfx-shimmer" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl bg-[#FFF0F3] border border-[#F5D0D8] overflow-hidden"
          >
            <div className="aspect-[4/4.3] bg-[#FFE0E6] relative overflow-hidden">
              <div className="absolute inset-0 lxfx-shimmer" />
            </div>
            <div className="p-4 space-y-2.5">
              <div className="h-3 w-12 rounded bg-[#F5D0D8]" />
              <div className="h-4 w-3/4 rounded bg-[#F5D0D8]" />
              <div className="h-3 w-1/3 rounded bg-[#F5D0D8]" />
              <div className="h-8 w-full rounded-full bg-[#F5D0D8] mt-3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
