export default function DashboardLoading() {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <div className="h-7 w-36 rounded-lg shimmer mb-2" />
        <div className="h-4 w-52 rounded shimmer" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card p-4">
            <div className="flex justify-between mb-3">
              <div className="h-3 w-16 rounded shimmer" />
              <div className="w-7 h-7 rounded-lg shimmer" />
            </div>
            <div className="h-8 w-12 rounded shimmer" />
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card p-5">
          <div className="h-4 w-28 rounded shimmer mb-4" />
          <div className="h-48 rounded-lg shimmer" />
        </div>
        <div className="space-y-4">
          <div className="card p-5 h-36 shimmer" />
          <div className="card p-5 h-48 shimmer" />
        </div>
      </div>
    </div>
  );
}
