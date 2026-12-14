import { useState } from 'react'
import { emotionAppearance } from '../../features/activities/emotion-appearance'
import './EmotionMedal.css'

export function EmotionMedal({ src, alt = '', emotion, size = 'large' }: {
  src?: string
  alt?: string
  emotion?: string
  size?: 'large' | 'small'
}) {
  const [failedImage, setFailedImage] = useState<string>()
  return (
    <span className="emotion-medal" data-size={size} data-emotion={emotion && emotionAppearance(emotion)?.tone}>
      <span className="emotion-medal-medallion">
        {src && src !== failedImage
          ? <img src={src} alt={alt} loading={size === 'small' ? 'lazy' : undefined}
              onError={() => setFailedImage(src)} />
          : <span aria-hidden="true">★</span>}
      </span>
    </span>
  )
}
