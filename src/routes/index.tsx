import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useCallback } from 'react'
import { Portfolio } from '../app/Portfolio.tsx'

export const Route = createFileRoute('/')({ component: Index })

function Index() {
  const router = useRouter()
  const replaceHash = useCallback(
    (hash: string) => {
      void router.navigate({
        to: '/',
        hash: hash.slice(1),
        search: true,
        replace: true,
        resetScroll: false,
        hashScrollIntoView: false,
      })
      // Keep the address and camera in sync for consecutive keyboard events.
      router.history.flush()
    },
    [router],
  )
  return <Portfolio replaceHash={replaceHash} />
}
