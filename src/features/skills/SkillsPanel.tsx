import { skills } from '../../content/skills.ts'
import { number } from '../../shared/dom.js'
import { levels } from '../../tour/timeline.ts'

function SkillButtons({ variant }: { variant: 'names' | 'points' | 'numbers' }) {
  return skills.map(({ id, label }, i) => (
    <button
      type="button"
      key={id}
      data-place={levels[i]}
      aria-label={label}
      title={label}
      tabIndex={variant === 'points' ? -1 : undefined}
    >
      {variant === 'numbers' ? (
        number(i)
      ) : (
        <>
          <b>{number(i)}</b>
          {variant === 'names' ? label : null}
        </>
      )}
    </button>
  ))
}
export function Skills() {
  return (
    <>
      <section id="brain-view" aria-labelledby="brain-title" inert>
        <div className="title">
          <div className="eyebrow">
            <span></span>Engineering
          </div>
          <h2 id="brain-title">
            Skills<span className="period">.</span>
          </h2>
          <fieldset id="areas" aria-label="Explore a skill">
            <SkillButtons variant="names" />
          </fieldset>
        </div>
        <div id="cortex" aria-hidden="true">
          <SkillButtons variant="points" />
        </div>
      </section>
      <section id="expertise" className="title" aria-labelledby="discipline" inert>
        <div className="eyebrow">
          <span></span>
          <b id="level-name">Engineering</b>
          <em id="level-no"></em>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h2 id="discipline">Skills</h2>
          <h3 id="field">Engineering</h3>
          <p id="ability"></p>
          <div id="stack"></div>
        </div>
        <fieldset id="level-list" aria-label="Choose a skill">
          <button
            type="button"
            id="all-skills"
            data-route="skills"
            aria-label="All skills"
            title="All skills"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.55"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M8 8h8v8H8zM16 8l3-3M16 16l3 3M8 16l-3 3M8 8L5 5" />
            </svg>
          </button>
          <SkillButtons variant="numbers" />
        </fieldset>
      </section>
    </>
  )
}
