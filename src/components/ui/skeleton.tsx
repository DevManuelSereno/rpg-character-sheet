export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-shimmer rounded-md bg-linear-to-r from-surface via-surface-raised to-surface bg-size-[200%_100%] motion-reduce:animate-none ${className}`}
    />
  )
}
