// 小红花图标 — 替代 🌺 emoji，温暖可爱的 5 瓣小花
// 玫瑰红花瓣 + 暖金花蕊
export function FlowerIcon({
  size = 24,
  className = '',
}: {
  size?: number
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      style={{ display: 'inline', verticalAlign: '-0.125em' }}
      aria-hidden="true"
    >
      {/* 5 片花瓣，交替两色增加层次 */}
      <g transform="translate(50, 50)">
        <ellipse cx="0" cy="-24" rx="18" ry="26" fill="#f43f5e" transform="rotate(0)" />
        <ellipse cx="0" cy="-24" rx="18" ry="26" fill="#ec4899" transform="rotate(72)" />
        <ellipse cx="0" cy="-24" rx="18" ry="26" fill="#f43f5e" transform="rotate(144)" />
        <ellipse cx="0" cy="-24" rx="18" ry="26" fill="#ec4899" transform="rotate(216)" />
        <ellipse cx="0" cy="-24" rx="18" ry="26" fill="#f43f5e" transform="rotate(288)" />
        {/* 花蕊 */}
        <circle cx="0" cy="0" r="11" fill="#fbbf24" />
        <circle cx="0" cy="0" r="6" fill="#f59e0b" />
      </g>
    </svg>
  )
}

// 小号版本，用于行内文字
export function FlowerIconSmall({ className = '' }: { className?: string }) {
  return <FlowerIcon size={20} className={className} />
}
