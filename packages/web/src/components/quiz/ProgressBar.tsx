interface ProgressBarProps {
  current: number
  total: number
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const pct = Math.round((current / total) * 100)

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-base-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${pct}%`,
            background: 'linear-gradient(90deg, #f43f5e, #fbbf24)',
          }}
        />
      </div>
      <span className="text-xs text-base-content/50 font-mono w-16 text-right tabular-nums">
        {pct}%
      </span>
    </div>
  )
}
