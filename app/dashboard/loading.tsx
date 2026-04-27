export default function DashboardLoading() {
  return (
    <div
      className="min-h-screen animate-pulse bg-[var(--surface-canvas)] p-4 md:p-8 motion-reduce:animate-none"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="h-14 rounded-[var(--radius-md)] bg-[var(--surface-sunken)] shadow-[var(--shadow-raised)]" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 rounded-[var(--radius-md)] bg-[var(--surface-raised)] shadow-[var(--shadow-raised)]"
            />
          ))}
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="h-96 rounded-[var(--radius-md)] bg-[var(--surface-raised)] shadow-[var(--shadow-raised)]" />
          <div className="h-96 rounded-[var(--radius-md)] bg-[var(--surface-raised)] shadow-[var(--shadow-raised)]" />
        </div>
      </div>
    </div>
  );
}
