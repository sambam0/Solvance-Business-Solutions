import { forwardRef } from 'react'
import { motion } from 'framer-motion'

export const EASE_OUT = [0.23, 1, 0.32, 1]

/**
 * Scroll-triggered fade-up wrapper. Plays once.
 */
export default function FadeIn({ children, delay = 0, className = '', style, ...props }) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

const group = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
}

/**
 * Reveals its StaggerItem children in sequence when the group scrolls in.
 * The group triggers once for all children, so items that sit off-screen
 * horizontally (mobile carousels) are already visible when swiped to.
 */
export const Stagger = forwardRef(function Stagger({ children, as = 'div', className = '', ...props }, ref) {
  const Tag = motion[as]
  return (
    <Tag
      ref={ref}
      className={className}
      variants={group}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
      {...props}
    >
      {children}
    </Tag>
  )
})

export function StaggerItem({ children, as = 'div', className = '', ...props }) {
  const Tag = motion[as]
  return (
    <Tag className={className} variants={item} {...props}>
      {children}
    </Tag>
  )
}
