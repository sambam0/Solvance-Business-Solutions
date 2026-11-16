'use client'

import { useRouter } from 'next/navigation'
import { authClient } from '../lib/auth/client'

export default function SignOutButton() {
  const router = useRouter()
  return (
    <button
      type="button"
      className="btn text"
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
