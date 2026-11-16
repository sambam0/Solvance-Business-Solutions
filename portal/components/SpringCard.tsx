'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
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
  /** Set true to skip surface border/bg when wrapping an existing styled surface like .lead */
  bare?: boolean
}

const MotionLink = motion.create(Link)

export default function SpringCard({
  children,
  className = '',
  style,
  hoverY = -2,
  href,
  bare = false,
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

  const classes = bare ? className.trim() : `surface ${className}`.trim()

  // Apple §4: Critically damped spring (bounce: 0, duration: 0.36) — graceful, never wobbly
  const motionProps = {
    ref: cardRef as never,
    className: classes,
    style,
    onMouseMove: handleMouseMove,
    whileHover: reduceMotion || hoverY === 0
      ? undefined
      : { y: hoverY, boxShadow: '0 0 0 1px var(--line-2), var(--shadow-lg)' },
    whileTap: reduceMotion || !href ? undefined : { scale: 0.988 },
    transition: { type: 'spring' as const, bounce: 0, duration: 0.36 },
  }

  if (href) {
    return (
      <MotionLink href={href} {...motionProps}>
        {children}
      </MotionLink>
    )
  }

  return <motion.div {...motionProps}>{children}</motion.div>
}
