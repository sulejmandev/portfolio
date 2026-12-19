import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  return createRouter({
    routeTree,
    // The camera synchronizes native scroll with the active chapter.
    scrollRestoration: false,
    defaultHashScrollIntoView: false,
    defaultPreload: 'intent',
  })
}
declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
