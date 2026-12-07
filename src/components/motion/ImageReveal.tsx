import { motion } from 'motion/react'
import type { ImageAsset } from '../../config/types'
import { EASE, VIEWPORT } from '../../lib/motion'

interface ImageRevealProps {
  image: ImageAsset
  className?: string
  imgClassName?: string
  /** Direction the curtain opens towards. */
  from?: 'bottom' | 'top' | 'left' | 'right'
  delay?: number
  priority?: boolean
  sizes?: string
}

const CLOSED = {
  bottom: 'inset(100% 0% 0% 0%)',
  top: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
}

/** Editorial clip-path reveal with a slow counter-scale on the photograph. */
export function ImageReveal({ image, className = '', imgClassName = '', from = 'bottom', delay = 0, priority, sizes }: ImageRevealProps) {
  return (
    <motion.div
      className={`relative overflow-hidden ${className}`}
      initial={{ clipPath: CLOSED[from] }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      viewport={VIEWPORT}
      transition={{ duration: 1.4, delay, ease: EASE }}
    >
      <motion.img
        src={image.src}
        srcSet={image.srcSet}
        sizes={sizes}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`h-full w-full object-cover ${imgClassName}`}
        initial={{ scale: 1.18 }}
        whileInView={{ scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 2, delay, ease: EASE }}
      />
    </motion.div>
  )
}
