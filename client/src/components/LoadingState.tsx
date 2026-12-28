export function LoadingGrid() {
  return (
    <div
      className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading models"
    >
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="h-[360px] animate-shimmer rounded-[20px] bg-[linear-gradient(90deg,var(--color-mist)_25%,#e5eeec_50%,var(--color-mist)_75%)] bg-[length:200%_100%] motion-reduce:animate-none"
        />
      ))}
    </div>
  );
}
