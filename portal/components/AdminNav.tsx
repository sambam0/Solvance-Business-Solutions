'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import SignOutButton from './SignOutButton'

const ITEMS = [
  { href: '/admin', label: 'Inbox', match: (p: string) => p === '/admin' || p.startsWith('/admin/tickets') || p.startsWith('/admin/projects') },
  { href: '/admin/clients', label: 'Clients', match: (p: string) => p.startsWith('/admin/clients') },
] as const

export default function AdminNav() {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()

  return (
    <nav className="shell-nav" aria-label="Admin">
      <div className="shell-pill-group">
        {ITEMS.map((item) => {
          const active = item.match(pathname)
          return (
            <Link
              key={item.href}
              href={item.href}
              className="shell-nav-item"
              data-active={active ? 'true' : 'false'}
            >
              {active ? (
                <motion.span
                  layoutId="admin-nav-pill"
                  className="shell-nav-pill"
                  transition={
                    reduceMotion
                      ? { duration: 0.15 }
                      : { type: 'spring', bounce: 0, duration: 0.34 }
                  }
                />
              ) : null}
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
      <SignOutButton />
    </nav>
  )
}
