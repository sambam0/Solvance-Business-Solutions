'use client'

import { useRouter } from 'next/navigation'
import { authClient } from '../lib/auth/client'

export default function SignOutButton() {
  const router = useRouter()
  return (
    <button
      type="button"
      className="btn ghost"
      style={{ minHeight: 36, padding: '6px 12px' }}
      onClick={() =>
        authClient.signOut({
          fetchOptions: {
            onSuccess: () => {
              router.push('/login')
              router.refresh()
            },
          },
        })
      }
    >
      Sign out
    </button>
  )
}
