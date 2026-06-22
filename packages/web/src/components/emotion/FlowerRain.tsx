import { useEffect, useRef } from 'react'
import confetti from 'canvas-confetti'
import { motion } from 'framer-motion'

interface FlowerRainProps {
  onClose: () => void
}

// 小红花 SVG path（简化五瓣花）
const FLOWER_SVG = 'M 0,-10 C 0,-4 4,-2 6,0 C 4,2 0,4 0,10 C 0,4 -4,2 -6,0 C -4,-2 0,-4 0,-10 Z'

export function FlowerRain({ onClose }: FlowerRainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const myConfetti = confetti.create(canvasRef.current, {
      resize: true,
      useWorker: false,
    })

    // 自定义小红花形状
    const flowerShape = confetti.shapeFromPath({ path: FLOWER_SVG })

    const duration = 15000
    const end = Date.now() + duration
    const colors = ['#f43f5e', '#ec4899', '#fbbf24', '#ff6b6b', '#ff9ff3']

    const frame = () => {
      myConfetti({
        particleCount: 3,
        angle: 60 + Math.random() * 60,
        spread: 80,
        origin: { x: Math.random(), y: -0.1 },
        colors,
        shapes: [flowerShape, 'circle'],
        scalar: 1.5 + Math.random() * 2,
        ticks: 300,
        gravity: 0.6 + Math.random() * 0.4,
        drift: (Math.random() - 0.5) * 0.5,
      })

      if (Date.now() < end) {
        requestAnimationFrame(frame)
      }
    }

    frame()

    // 10 秒后自动关闭
    const timer = setTimeout(onClose, 10000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="flower-rain-overlay" style={{ pointerEvents: 'auto' }}>
      {/* 半透明背景 */}
      <div className="absolute inset-0 bg-black/30" />

      {/* canvas 飘落层 */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
      />

      {/* 中心文字 */}
      <motion.div
        className="relative z-10 text-center"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.8, type: 'spring' }}
      >
        <h1
          className="text-4xl md:text-6xl font-bold text-gray-900 mb-4"
          style={{ textShadow: '0 0 40px rgba(244, 63, 94, 0.3)' }}
        >
          送你一朵小红花 🌸
        </h1>
        <button className="btn btn-primary btn-lg" onClick={onClose}>
          谢谢你~
        </button>
      </motion.div>
    </div>
  )
}
