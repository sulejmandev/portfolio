import { createRoot } from 'react-dom/client'
import { Portfolio } from './app/Portfolio.tsx'
import './styles/site.css'

// The file:// build has no HTTP router or server. It mounts the same React tree.
const root = document.getElementById('portfolio')
if (!root) throw Error('Missing portfolio mount')
const { start, sample, delivery, inline } = root.dataset
function replaceHash(hash: string) {
  try {
    history.replaceState(history.state, '', hash)
  } catch {
    // Some local viewers restrict the history API.
  }
}
createRoot(root).render(
  <Portfolio
    replaceHash={replaceHash}
    inline={inline !== undefined}
    start={start}
    sample={sample}
    delivery={delivery}
  />,
)
