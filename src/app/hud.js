import { skills } from '../content/skills.ts'
import { $, number } from '../shared/dom.js'
import { clamp as bound, smooth } from '../shared/math.ts'
import { selection } from '../tour/selection.ts'
import { travelLabel } from '../tour/street.ts'
import {
  AI,
  ARRIVE,
  CITY_END,
  crossingAt,
  DEPART,
  DISSOLVE,
  END,
  LANDING,
  LAST,
  levels,
  MAP,
  PROJECTS,
  places,
  SKILLS,
} from '../tour/timeline.ts'

export function createHud({ frame, reduce, invalidate }, jobs) {
  const travel = $('travel')
  let shown = -1
  const map = $('experience-map'),
    work = $('work')
  const markers = [...map.querySelectorAll('[data-place]')]
  const tabs = document.querySelectorAll('.stops [data-place]')
  const townLabels = $('towns').children
  const expertise = $('expertise')
  let discipline = -1,
    hint = -1
  const brainView = $('brain-view')
  function pointAt(i) {
    hint = i
    for (const list of [$('areas'), $('cortex')]) {
      Array.from(list.children).forEach((el, k) => {
        el.classList.toggle('pointed', k === i)
      })
    }
    invalidate?.()
  }
  const selectors = document.querySelectorAll('#level-list [data-place]')
  for (const list of [$('areas'), $('cortex')]) {
    Array.from(list.children).forEach((button, i) => {
      button.onpointerenter = button.onfocus = () => pointAt(i)
      button.onpointerleave = button.onblur = () => pointAt(-1)
    })
  }
  function updateSkills(t, shortcut) {
    const { index, copy, overview } = selection(t, shortcut)
    frame.style.setProperty('--cortex', overview)
    if (brainView.inert !== overview < 0.68) brainView.inert = overview < 0.68
    if (hint >= 0 && brainView.inert) pointAt(-1)
    frame.style.setProperty('--skills', Math.max(overview, copy))
    frame.style.setProperty('--copy', copy)
    frame.style.setProperty('--three', bound((t - MAP) / (SKILLS - MAP)))
    frame.style.setProperty('--four', bound((t - SKILLS) / (PROJECTS - SKILLS)))
    frame.classList.toggle('engineering', crossingAt(t) > 0.66 && t < AI + 0.38)
    frame.classList.toggle('showcase', t >= AI + 0.38)
    frame.classList.toggle('street-title', Math.abs(t - PROJECTS) < 0.1)
    frame.classList.toggle('onstreet', t >= DISSOLVE + 0.2 && t <= CITY_END)
    frame.classList.toggle('closing', t > CITY_END)
    frame.style.setProperty('--five', bound((t - PROJECTS) / (END - PROJECTS)))
    $('autoplay').hidden = reduce.matches || t < PROJECTS - 0.01 || t >= CITY_END - 0.002
    if (expertise.inert !== copy < 0.65) expertise.inert = copy < 0.65
    if (index === discipline) return
    discipline = index
    const { label: short, name, technologies, explanation } = skills[index]
    $('level-name').textContent = 'Skills'
    $('level-no').textContent = `${number(index)} / ${number(skills.length - 1)}`
    const title = short
    const stop = document.createElement('span')
    stop.className = 'period'
    stop.textContent = '.'
    $('discipline').replaceChildren(title, stop)
    $('discipline').style.textTransform = short === 'APIs' ? 'none' : 'uppercase'
    $('discipline').style.setProperty('--letters', title.length)
    $('field').textContent = name
    $('ability').textContent = explanation
    $('stack').replaceChildren(
      ...technologies.split(', ').map((tool) => {
        const el = document.createElement('span')
        el.textContent = tool
        return el
      }),
    )
    selectors.forEach((el, i) => {
      el.setAttribute('aria-current', String(i === index))
    })
  }

  function updateNavigation(t, { id, mapFade, detail }, shortcut) {
    updateSkills(t, shortcut)
    frame.style.setProperty('--map', mapFade)
    frame.style.setProperty('--detail', detail)
    frame.style.setProperty('--portal', smooth(1, 1.16, t) * (1 - smooth(1.52, 1.74, t)))
    frame.style.setProperty('--one', bound(t))
    frame.style.setProperty('--two', bound((t - 1) / (MAP - 1)))
    frame.classList.toggle('inside', t > 0.94 && t < 1.56)
    frame.classList.toggle('tour', t >= 1.56)
    frame.classList.toggle('end', t >= END - 0.035)
    if (map.inert !== mapFade < 0.68) map.inert = mapFade < 0.68
    if (work.inert !== detail < 0.66) work.inert = detail < 0.66
    if (id !== shown && id >= 0) {
      const job = jobs[id]
      $('count').textContent = `${number(id)} / ${number(jobs.length - 1)}`
      $('district').textContent = job.place
      const words = job.company.split(' ')
      if (words.length === 1) $('employer').textContent = job.company
      else
        $('employer').replaceChildren(
          words.slice(0, -1).join(' '),
          document.createTextNode(' '),
          document.createElement('br'),
          words.at(-1),
        )
      const period = document.createElement('span')
      period.className = 'period'
      period.textContent = '.'
      $('employer').append(period)
      $('demo').hidden = !job.sample && !job.landmark
      $('demo').textContent = job.landmark ? 'Location' : 'Sample'
      $('position').textContent = [job.role, job.period].filter(Boolean).join(' · ')
      $('summary').textContent = job.summary
      tabs.forEach((el, i) => {
        el.setAttribute('aria-current', String(i === id))
      })
      shown = id
    }
    const label =
      t >= END - 0.035
        ? 'Back to start'
        : t >= LANDING - 0.09
          ? 'Get in touch'
          : t >= PROJECTS - 0.023
            ? travelLabel(t)
            : t >= AI - 0.023
              ? 'Into the city'
              : t >= levels[0] - 0.023
                ? 'Next skill'
                : t >= SKILLS - 0.023
                  ? 'First skill'
                  : t >= LAST - 0.023
                    ? 'Explore skills'
                    : t >= DEPART - 0.023 && t < ARRIVE - 0.023
                      ? 'Fly to Amman'
                      : t >= places[0] - 0.023
                        ? 'Next stop'
                        : t >= MAP - 0.023
                          ? 'First stop'
                          : t > 0.94
                            ? 'Explore experience'
                            : t > 0.592
                              ? 'Take a seat'
                              : t > 0.08
                                ? 'Continue to studio'
                                : 'Scroll to explore'
    if (travel.getAttribute('aria-label') !== label) {
      $('travelLabel').textContent = label
      travel.setAttribute('aria-label', label)
    }
  }
  return {
    updateNavigation,
    markers,
    townLabels,
    get hint() {
      return hint
    },
  }
}
