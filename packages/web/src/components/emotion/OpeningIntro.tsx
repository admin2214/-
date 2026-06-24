import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface OpeningIntroProps {
  onComplete: () => void
}

export function OpeningIntro({ onComplete }: OpeningIntroProps) {
  const [text, setText] = useState('')
  const [phase, setPhase] = useState<'entering' | 'typing' | 'exploding'>('entering')
  const inputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isComposing = useRef(false)

  const MAX_LENGTH = 9

  useEffect(() => {
    const timer = setTimeout(() => {
      setPhase('typing')
      inputRef.current?.focus()
    }, 2500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const handleClick = () => {
      if (phase === 'typing') inputRef.current?.focus()
    }
    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [phase])

  // 流星粒子拖尾散去特效引擎
  const triggerExplosion = () => {
    setPhase('exploding')

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const particles: {
      x: number; y: number; vx: number; vy: number
      alpha: number; decay: number; size: number
    }[] = []
    const cx = window.innerWidth / 2
    const cy = window.innerHeight / 2

    // 150个向外爆炸的光效粒子
    for (let i = 0; i < 150; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = Math.random() * 10 + 5
      particles.push({
        x: cx, y: cy + 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.015 + 0.01,
        size: Math.random() * 2 + 1,
      })
    }

    let animationFrameId: number
    const render = () => {
      // 半透明黑色填充，制造拖尾残影效果
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      let active = false
      for (const p of particles) {
        if (p.alpha > 0) active = true
        p.x += p.vx
        p.y += p.vy
        p.alpha -= p.decay

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, p.alpha)})`
        ctx.fill()
      }

      if (active) animationFrameId = requestAnimationFrame(render)
    }
    render()

    // 散去后回调释放主应用
    setTimeout(() => {
      cancelAnimationFrame(animationFrameId)
      onComplete()
    }, 2000)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && text.trim().length > 0) {
      triggerExplosion()
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[10000] bg-black flex flex-col items-center justify-center overflow-hidden"
      exit={{ opacity: 0 }}
      transition={{ duration: 1.5, ease: 'easeInOut' }}
    >
      <input
        ref={inputRef}
        type="text"
        className="absolute opacity-0 pointer-events-none"
        value={text}
        onChange={(e) => {
          // 中文输入法组合拼音时不截断，等 compositionend 再处理
          const val = e.target.value
          if (!isComposing.current) {
            setText(val.slice(0, MAX_LENGTH))
          } else {
            setText(val)
          }
        }}
        onCompositionStart={() => { isComposing.current = true }}
        onCompositionEnd={(e) => {
          isComposing.current = false
          setText((e.target as HTMLInputElement).value.slice(0, MAX_LENGTH))
        }}
        onKeyDown={handleKeyDown}
        disabled={phase === 'exploding'}
      />

      <canvas
        ref={canvasRef}
        className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-300 ${phase === 'exploding' ? 'opacity-100' : 'opacity-0'}`}
      />

      <div className={`relative z-20 flex flex-col items-center transition-opacity duration-500 ${phase === 'exploding' ? 'opacity-0 scale-110 blur-sm' : 'opacity-100'}`}>
        <motion.h1
          className="text-white text-xl md:text-3xl font-display font-light tracking-wider mb-12 text-center px-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
          style={{ textShadow: '0 0 10px rgba(255,255,255,0.4), 0 0 20px rgba(255,255,255,0.2)' }}
        >
          世界会奖励大方的说自己想要的人。
        </motion.h1>

        <motion.div
          className="flex items-end gap-1 md:gap-2 text-2xl md:text-4xl font-display"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'entering' ? 0 : 1 }}
          transition={{ duration: 1 }}
        >
          <span className="text-white mr-2" style={{ textShadow: '0 0 15px rgba(255,255,255,0.5)' }}>
            我想要
          </span>

          <div className="flex gap-1 md:gap-2 relative">
            {Array.from({ length: MAX_LENGTH }).map((_, i) => {
              const char = text[i]
              const isWaving = !char && phase === 'typing'

              return (
                <motion.div
                  key={`${i}-${char || 'empty'}`}
                  className="flex flex-col items-center justify-end h-12 md:h-14 w-6 md:w-10 relative"
                  initial={char ? { color: '#ffffff', textShadow: '0 0 10px rgba(255,255,255,0.8)' } : {}}
                  animate={
                    char
                      ? {
                          color: ['#ffffff', '#FFEA00', '#FFD700'],
                          textShadow: ['0 0 15px rgba(255,255,255,0.8)', '0 0 20px rgba(255,234,0,0.8)', '0 0 25px rgba(255,215,0,0.8)'],
                        }
                      : {
                          y: isWaving ? [0, -6, 0] : 0,
                          textShadow: '0 0 8px rgba(255,255,255,0.5)',
                        }
                  }
                  transition={
                    char
                      ? { duration: 1.5, ease: 'easeInOut' }
                      : { y: { repeat: Infinity, duration: 1.5, delay: i * 0.1, ease: 'easeInOut' } }
                  }
                >
                  <span className="absolute bottom-2 font-bold z-10">{char}</span>
                  <span className={`w-full h-[2px] bg-white ${!char && 'opacity-60'}`} />
                </motion.div>
              )
            })}

            {text.length < MAX_LENGTH && phase === 'typing' && (
              <motion.div
                className="absolute bottom-2 w-[2px] h-8 bg-white"
                style={{ left: `${text.length * (window.innerWidth < 768 ? 28 : 48)}px` }}
                animate={{ opacity: [1, 0, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
              />
            )}
          </div>
        </motion.div>

        <motion.p
          className="text-white/40 text-xs md:text-sm mt-12 tracking-widest font-light"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'typing' && text.length > 0 ? 0.8 : 0.4 }}
        >
          {text.length > 0 ? '( 写下目标，按回车键确认 )' : '在这里输入你想要的，点亮这片夜空...'}
        </motion.p>
      </div>
    </motion.div>
  )
}
