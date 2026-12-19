import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { metadata } from '../content/metadata.ts'
import stylesheet from '../styles/site.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width,initial-scale=1,viewport-fit=cover' },
      { name: 'theme-color', content: '#07090b' },
      { title: metadata.title },
      { name: 'description', content: metadata.description },
    ],
    links: [
      { rel: 'icon', href: metadata.icon },
      { rel: 'stylesheet', href: stylesheet },
    ],
  }),
  shellComponent: Document,
})
function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
