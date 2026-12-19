import { jobs } from '../../content/experience.ts'
import { number } from '../../shared/dom.js'

function marker(job: (typeof jobs)[number], i: number) {
  return (
    <button
      type="button"
      key={job.at}
      className={i ? 'leg' : 'marker'}
      data-place={job.at}
      aria-label={`${number(i)} ${job.place} ${job.company}${job.sample ? ' (sample)' : ''}`}
    >
      <b>{`${number(i)}  ${job.place}`}</b>
    </button>
  )
}
export function Experience() {
  return (
    <>
      <section id="experience-map" aria-labelledby="experience-title" inert>
        <div className="title">
          <div className="eyebrow">
            <span></span>Irbid to Amman
          </div>
          <h2 id="experience-title">
            Experience<span className="period">.</span>
          </h2>
          <p>One stop in Irbid. Four in Amman.</p>
        </div>
        <div id="markers">{jobs.slice(0, 1).map(marker)}</div>
        <div id="amman-stops">
          <strong>Amman ↓</strong>
          {jobs.slice(1).map((job, i) => marker(job, i + 1))}
        </div>
      </section>
      <section id="work" className="title" aria-labelledby="employer" inert>
        <div className="eyebrow">
          <span></span>
          <strong id="district"></strong>
          <b id="count"></b>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h2 id="employer">Experience</h2>
          <div className="job">
            <span id="position"></span>
            <span id="demo">Sample</span>
          </div>
          <p id="summary"></p>
        </div>
        <fieldset className="stops" aria-label="Experience stops">
          <button
            type="button"
            id="all"
            aria-label="Experience map"
            data-route="experience"
            title="Experience map"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.55"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17" />
            </svg>
          </button>
          {jobs.map((job, i) => (
            <button key={job.at} type="button" data-place={job.at} aria-label={job.company}>
              {number(i)}
            </button>
          ))}
        </fieldset>
      </section>
    </>
  )
}
