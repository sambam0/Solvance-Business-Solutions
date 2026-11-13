'use client'

import { useReducedMotion } from 'framer-motion'
import { motion } from 'framer-motion'
import {
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  useRef,
} from 'react'

type Props = {
  children: ReactNode
  className?: string
  style?: CSSProperties
  hoverY?: number
  href?: string
}

export default function SpringCard({
  children,
  className = '',
  style,
  hoverY = -4,
  href,
}: Props) {
  const cardRef = useRef<HTMLDivElement | HTMLAnchorElement>(null)
  const reduceMotion = useReducedMotion()

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const card = cardRef.current
    if (!card) return
    const r = card.getBoundingClientRect()
    card.style.setProperty('--glow-x', `${((e.clientX - r.left) / r.width) * 100}%`)
    card.style.setProperty('--glow-y', `${((e.clientY - r.top) / r.height) * 100}%`)
  }

  const classes = `surface ${className}`.trim()
  const motionProps = {
    ref: cardRef as never,
    className: classes,
    style,
    onMouseMove: handleMouseMove,
    whileHover: reduceMotion
      ? undefined
      : { y: hoverY, boxShadow: '0 0 0 1px var(--line-2), var(--shadow-lg)' },
    transition: { type: 'spring' as const, stiffness: 300, damping: 22 },
  }

  if (href) {
    return (
      <motion.a href={href} {...motionProps}>
        {children}
      </motion.a>
    )
  }

  return <motion.div {...motionProps}>{children}</motion.div>
}
