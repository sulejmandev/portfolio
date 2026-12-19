import { memo, useEffect, useRef } from 'react'
import { Contact } from '../features/contact/ContactPanel.tsx'
import { Experience } from '../features/experience/Experience.tsx'
import { Skills } from '../features/skills/SkillsPanel.tsx'
import { Introduction } from '../features/studio/Introduction.tsx'
import { Controls, Header } from './Chrome.tsx'

type Props = {
  replaceHash: (hash: string) => void
  inline?: boolean
  start?: string
  sample?: string
  delivery?: string
}

// React owns the controls. The renderer writes each frame directly to the same canvas.
export const Portfolio = memo(function Portfolio({
  replaceHash,
  inline,
  start,
  sample,
  delivery,
}: Props) {
  const playback = useRef<((external: boolean) => void) | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    import('../main.js').then(({ mountTour }) => {
      if (!signal.aborted) mountTour({ signal, replaceHash, playback })
    })
    return () => {
      controller.abort()
      playback.current = null
    }
  }, [replaceHash])
  return (
    <div
      id="frame"
      data-inline={inline ? '' : undefined}
      data-start={start}
      data-sample={sample}
      data-delivery={delivery}
    >
      <div id="lens" tabIndex={-1}>
        <canvas id="world" inert></canvas>
        <div className="filmic" aria-hidden="true"></div>
        <div className="safety" aria-hidden="true"></div>
        <div className="work-shade" aria-hidden="true"></div>
        <Header />
        <main>
          <Introduction />
          <Experience />
          <Skills />
          <section id="street-info" aria-live="polite" inert>
            <div className="eyebrow">
              <span></span>
              <b id="street-tag"></b>
            </div>
            <h2 id="street-name">Projects</h2>
            <p id="street-copy"></p>
          </section>
          <button type="button" id="screen-action" hidden></button>
          <button type="button" id="ticket" aria-label="Get a demo ticket" hidden></button>
          <Contact play={(external) => playback.current?.(external)} />
        </main>
        <Controls />
      </div>
    </div>
  )
})
