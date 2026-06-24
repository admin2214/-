// 小红花图标 — 温暖可爱的 5 瓣小花，暖橙花瓣 + 暖金花蕊
export function FlowerIcon({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className}
      style={{ display: 'inline', verticalAlign: '-0.125em' }} aria-hidden="true"
    >
      <g transform="translate(50, 50)">
        <ellipse cx="0" cy="-24" rx="18" ry="26" fill="#FDA16B" transform="rotate(0)" />
        <ellipse cx="0" cy="-24" rx="18" ry="26" fill="#FCA2A4" transform="rotate(72)" />
        <ellipse cx="0" cy="-24" rx="18" ry="26" fill="#FDA16B" transform="rotate(144)" />
        <ellipse cx="0" cy="-24" rx="18" ry="26" fill="#FCA2A4" transform="rotate(216)" />
        <ellipse cx="0" cy="-24" rx="18" ry="26" fill="#FDA16B" transform="rotate(288)" />
        <circle cx="0" cy="0" r="12" fill="#FFDA94" />
        <circle cx="0" cy="0" r="6" fill="#FFD8C9" opacity="0.8" />
      </g>
    </svg>
  )
}

// 小号版本，用于行内文字
export function FlowerIconSmall({ className = '' }: { className?: string }) {
  return <FlowerIcon size={20} className={className} />
}
