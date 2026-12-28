export default function ProductLoading() {
  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 aspect-square rounded-3xl bg-[#FFE0E6] relative overflow-hidden">
          <div className="absolute inset-0 lxfx-shimmer" />
        </div>
        <div className="lg:col-span-6 space-y-5">
          <div className="h-4 w-32 rounded bg-[#F5D0D8]" />
          <div className="h-12 w-4/5 rounded-xl bg-[#FFE0E6] relative overflow-hidden">
            <div className="absolute inset-0 lxfx-shimmer" />
          </div>
          <div className="h-8 w-40 rounded bg-[#F5D0D8]" />
          <div className="h-24 w-full rounded-2xl bg-[#FFF0F3]" />
          <div className="h-12 w-full rounded-full bg-[#F5D0D8]" />
        </div>
      </div>
    </div>
  );
}
