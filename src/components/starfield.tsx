import { View } from '@tarojs/components'
import { useEffect, useState } from 'react'
import './starfield.css'

interface Star {
  id: number
  x: number
  y: number
  size: string
  color: string
  delay: number
  duration: number
  opacity: number
}

export default function Starfield() {
  const [stars, setStars] = useState<Star[]>([])

  useEffect(() => {
    const sizes = ['xs', 'sm', 'sm', 'md', 'md', 'md', 'lg', 'lg', 'xl']
    const colors = ['white', 'white', 'white', 'white', 'white', 'purple', 'cyan', 'warm']
    const result: Star[] = []
    for (let i = 0; i < 133; i++) {
      result.push({
        id: i,
        x: Math.random() * 96 + 2,
        y: Math.random() * 96 + 2,
        size: sizes[Math.floor(Math.random() * sizes.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 8,
        duration: 2 + Math.random() * 6,
        opacity: 0.3 + Math.random() * 0.7
      })
    }
    setStars(result)
  }, [])

  return (
    <View className="starfield">
      {stars.map(star => (
        <View
          key={star.id}
          className={`star star--${star.size} star--${star.color}`}
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
            opacity: star.opacity
          }}
        />
      ))}
    </View>
  )
}
