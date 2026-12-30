import { useStore } from '../context/StoreContext';

function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`page-skeleton__block ${className}`} />;
}

function ProductCards() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="rounded-lg border border-[#e8ebee] bg-white p-3 sm:p-4">
          <SkeletonBlock className="aspect-square rounded-md" />
          <SkeletonBlock className="mt-4 h-3 w-4/5 rounded" />
          <SkeletonBlock className="mt-2 h-3 w-3/5 rounded" />
          <SkeletonBlock className="mt-4 h-5 w-2/5 rounded" />
          <SkeletonBlock className="mt-4 h-10 w-full rounded-md" />
        </div>
      ))}
    </div>
  );
}

function StorefrontSkeleton({ page }: { page: string }) {
  return (
    <div className="min-h-screen bg-white">
      <div className="h-7 bg-[#f1f5f7]">
        <div className="mx-auto flex h-full max-w-[var(--wrapper-mw)] items-center justify-center px-5">
          <SkeletonBlock className="h-2 w-52 rounded" />
        </div>
      </div>
      <header className="border-b border-[#e9edef]">
        <div className="mx-auto flex max-w-[var(--wrapper-mw)] flex-wrap items-center gap-4 px-5 py-4">
          <SkeletonBlock className="h-10 w-36 shrink-0 rounded" />
          <SkeletonBlock className="hidden h-11 min-w-48 flex-1 rounded-md sm:block" />
          <div className="ml-auto flex gap-3">
            <SkeletonBlock className="h-10 w-10 rounded-full" />
            <SkeletonBlock className="h-10 w-10 rounded-full" />
          </div>
        </div>
        <div className="hidden border-t border-[#f0f2f3] sm:block">
          <div className="mx-auto flex max-w-[var(--wrapper-mw)] gap-6 px-5 py-3">
            {Array.from({ length: 6 }, (_, index) => (
              <SkeletonBlock key={index} className="h-3 w-20 rounded" />
            ))}
          </div>
        </div>
      </header>

      <main aria-busy="true" className="mx-auto min-h-[65vh] max-w-[var(--wrapper-mw)] px-5 py-7 sm:px-7 sm:py-10">
        {page === 'home' ? (
          <>
            <SkeletonBlock className="h-[220px] rounded-xl sm:h-[380px] lg:h-[450px]" />
            <div className="mt-8 flex gap-3 overflow-hidden">
              {Array.from({ length: 6 }, (_, index) => (
                <SkeletonBlock key={index} className="h-20 min-w-24 rounded-lg sm:h-28 sm:min-w-36" />
              ))}
            </div>
            <div className="mt-10 flex items-center justify-between">
              <SkeletonBlock className="h-7 w-48 rounded" />
              <SkeletonBlock className="h-4 w-20 rounded" />
            </div>
            <div className="mt-5"><ProductCards /></div>
          </>
        ) : page === 'catalog' ? (
          <>
            <SkeletonBlock className="h-8 w-64 rounded" />
            <SkeletonBlock className="mt-3 h-4 w-3/4 max-w-xl rounded" />
            <div className="mt-7 flex gap-2 overflow-hidden">
              {Array.from({ length: 6 }, (_, index) => (
                <SkeletonBlock key={index} className="h-9 min-w-24 rounded-full" />
              ))}
            </div>
            <div className="mt-8 grid gap-7 lg:grid-cols-[220px_minmax(0,1fr)]">
              <div className="hidden space-y-5 lg:block">
                {Array.from({ length: 5 }, (_, index) => (
                  <div key={index} className="space-y-3 border-b border-[#edf0f2] pb-4">
                    <SkeletonBlock className="h-4 w-28 rounded" />
                    <SkeletonBlock className="h-3 w-36 rounded" />
                    <SkeletonBlock className="h-3 w-32 rounded" />
                  </div>
                ))}
              </div>
              <div>
                <div className="mb-5 flex justify-between">
                  <SkeletonBlock className="h-4 w-28 rounded" />
                  <SkeletonBlock className="h-9 w-36 rounded" />
                </div>
                <ProductCards />
              </div>
            </div>
          </>
        ) : page === 'product' ? (
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <SkeletonBlock className="aspect-square w-full rounded-xl" />
            <div className="space-y-5 py-2">
              <SkeletonBlock className="h-4 w-32 rounded" />
              <SkeletonBlock className="h-8 w-4/5 rounded" />
              <SkeletonBlock className="h-4 w-2/3 rounded" />
              <SkeletonBlock className="h-8 w-40 rounded" />
              <SkeletonBlock className="h-24 w-full rounded" />
              <SkeletonBlock className="h-12 w-full max-w-sm rounded-md" />
              <div className="space-y-3 border-t border-[#edf0f2] pt-5">
                <SkeletonBlock className="h-4 w-48 rounded" />
                <SkeletonBlock className="h-4 w-64 rounded" />
              </div>
            </div>
          </div>
        ) : (
          <>
            <SkeletonBlock className="h-8 w-56 rounded" />
            <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
              <div className="space-y-4">
                {Array.from({ length: page === 'cart' ? 3 : 5 }, (_, index) => (
                  <div key={index} className="flex items-center gap-4 rounded-lg border border-[#e8ebee] p-4">
                    <SkeletonBlock className="h-20 w-20 shrink-0 rounded-md" />
                    <div className="flex-1 space-y-3">
                      <SkeletonBlock className="h-4 w-3/4 rounded" />
                      <SkeletonBlock className="h-3 w-2/5 rounded" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="h-fit space-y-5 rounded-lg border border-[#e8ebee] p-5">
                <SkeletonBlock className="h-5 w-36 rounded" />
                <SkeletonBlock className="h-4 w-full rounded" />
                <SkeletonBlock className="h-4 w-4/5 rounded" />
                <SkeletonBlock className="h-11 w-full rounded-md" />
              </div>
            </div>
          </>
        )}
      </main>
      <div className="h-36 bg-[#f5f7f8]" aria-hidden="true" />
      <span className="sr-only" role="status">Loading page</span>
    </div>
  );
}

function AdminSkeleton() {
  return (
    <div className="min-h-screen bg-[#f8f9fc] lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#dce2e6] bg-white p-5 lg:flex">
        <div>
          <div className="mb-8 flex items-center gap-3">
            <SkeletonBlock className="h-10 w-10 rounded" />
            <div className="space-y-2">
              <SkeletonBlock className="h-4 w-28 rounded" />
              <SkeletonBlock className="h-3 w-20 rounded" />
            </div>
          </div>
          <div className="space-y-3">
            {Array.from({ length: 10 }, (_, index) => (
              <SkeletonBlock key={index} className="h-10 w-full rounded" />
            ))}
          </div>
        </div>
        <SkeletonBlock className="h-14 w-full rounded" />
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex h-14 items-center justify-between border-b border-[#dce2e6] bg-white px-5 lg:hidden">
          <SkeletonBlock className="h-8 w-32 rounded" />
          <SkeletonBlock className="h-9 w-20 rounded" />
        </header>
        <main aria-busy="true" className="mx-auto min-h-[80vh] max-w-[1500px] space-y-7 p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-3">
              <SkeletonBlock className="h-7 w-64 rounded" />
              <SkeletonBlock className="h-4 w-80 max-w-full rounded" />
            </div>
            <SkeletonBlock className="h-10 w-32 rounded" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="space-y-4 rounded-lg border border-[#e2e7ea] bg-white p-5">
                <SkeletonBlock className="h-4 w-28 rounded" />
                <SkeletonBlock className="h-8 w-36 rounded" />
                <SkeletonBlock className="h-3 w-24 rounded" />
              </div>
            ))}
          </div>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
            <SkeletonBlock className="h-72 rounded-lg border border-[#e2e7ea] bg-white" />
            <SkeletonBlock className="h-72 rounded-lg border border-[#e2e7ea] bg-white" />
          </div>
          <div className="overflow-hidden rounded-lg border border-[#e2e7ea] bg-white p-5">
            <SkeletonBlock className="mb-5 h-5 w-40 rounded" />
            <div className="space-y-4">
              {Array.from({ length: 5 }, (_, index) => (
                <SkeletonBlock key={index} className="h-10 w-full rounded" />
              ))}
            </div>
          </div>
        </main>
      </div>
      <span className="sr-only" role="status">Loading admin page</span>
    </div>
  );
}

export function PageSkeleton() {
  const { route } = useStore();
  return route.area === 'admin'
    ? <AdminSkeleton />
    : <StorefrontSkeleton page={route.page} />;
}
