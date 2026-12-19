import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { duration, journey, stills } from '../src/content/delivery.ts'
import { jobs } from '../src/content/experience.ts'
import { actionAt, moments, sites } from '../src/content/projects.ts'
import { skills } from '../src/content/skills.ts'
import { composeMessage, draftLink } from '../src/features/contact/message.ts'
import { faceZ, interior } from '../src/features/projects/fronts.js'
import { planJump } from '../src/tour/motion.ts'
import { selection } from '../src/tour/selection.ts'
import {
  nearestMoment,
  travelEase,
  travelLabel,
  travelSequence,
  walkTime,
} from '../src/tour/street.ts'
import {
  AI,
  destinations,
  END,
  hashAt,
  levels,
  MAP,
  nearest,
  nextStop,
  PROJECTS,
  places,
  routeTime,
  SKILLS,
  stops,
  streetTime,
  streetX,
} from '../src/tour/timeline.ts'

test('Preserve all historical links, stop positions, and aliases', () => {
  const baseline = JSON.parse(readFileSync(new URL('./baseline.json', import.meta.url), 'utf8'))
  assert.deepEqual(destinations, baseline)
  for (const { id, at } of destinations) {
    assert.equal(routeTime(`#${id}`), at)
    assert.equal(hashAt(at), `#${id}`)
    assert.equal(nearest(at), at)
  }
  assert.equal(routeTime('#the-city'), PROJECTS)
  assert.equal(routeTime('#layers'), SKILLS)
  assert.equal(routeTime('#delivery'), END)
  assert.equal(routeTime('#unknown'), 0)
})

test('Native scroll and arrow destinations share the same order', () => {
  for (const [i, t] of stops.entries()) {
    assert.equal(nextStop(t, 1), stops[i + 1] ?? END)
    assert.equal(nextStop(t, -1), i ? stops[i - 1] : 0)
    if (!i) continue
    const previous = stops[i - 1]
    assert.ok(t > previous)
    assert.ok(planJump(t, previous).duration > 0)
    assert.equal(planJump(t, previous).duration, planJump(previous, t).duration)
  }
})

test('A map or skill shortcut can be reversed and retargeted', () => {
  const south = planJump(MAP, places[4])
  assert.equal(south.duration, 9.4)
  assert.equal(nextStop(3, 1, south.shortcut), places[4])
  assert.equal(nextStop(3, -1, south.shortcut), MAP)
  assert.equal(planJump(3, places[1], south.shortcut).shortcut, null)
  const brain = planJump(SKILLS, AI)
  assert.equal(brain.shortcut.brain, true)
  assert.equal(selection(AI - 0.1, brain.shortcut).index, 7)
  assert.equal(selection(SKILLS).overview, 1)
  assert.equal(selection(PROJECTS).copy, 0)
  assert.equal(skills[3].technologies, 'Node.js, NestJS, Python, C++, Golang')
  for (const [i, t] of levels.entries()) assert.equal(selection(t).index, i)
})

test('Irbid opens the route and the map keeps sample roles separate from landmarks', () => {
  assert.deepEqual(
    jobs.map((j) => j.place),
    ['Hayat Irbid Circle', 'Al Abdali', 'Mecca St', 'Gardens St', 'Wadi Saqra'],
  )
  assert.equal(jobs[0].city, 'Irbid')
  assert.ok(jobs.slice(0, 4).every((j) => j.sample))
  assert.equal(jobs[4].company, 'GoldenTik')
  assert.ok(jobs[4].landmark)
})

test('Project links and storefronts alternate across the street without mirroring', () => {
  assert.deepEqual(
    sites.map((s) => s.id),
    ['e-shobak', 'badna-mi', 'kahoul', 'oauth', 'marketplace', 'pc-paleh', 'cash-station', 'bss'],
  )
  for (const [i, site] of sites.entries()) {
    assert.equal(routeTime(site.id), streetTime(site.at))
    assert.equal(site.right, i % 2 === 0)
    assert.ok(site.enter < site.at && site.at < site.leave)
    const [, eye, look] = interior(site.x, site.at, [0, 2, 1], [0, 2, -1], 45)
    assert.equal((eye[2] + look[2]) / 2, faceZ(site))
    assert.equal(look[2] > eye[2], site.right)
  }
  assert.match(nearestMoment(7.66).tag, /Calisthenics/)
})

test('Screen actions and autoplay use the same local time scale as manual navigation', () => {
  for (const moment of moments) {
    const { at, action } = moment
    assert.ok(Math.abs(streetX(streetTime(at)) - at) < 1e-8)
    assert.equal(nearestMoment(at), moment)
    assert.equal(actionAt(at), action)
    if (action) assert.ok(moments.some((m) => m.at === action.destination))
  }
  assert.equal(actionAt(11.43).destination, 11.15)
  assert.equal(travelLabel(PROJECTS), 'Find the visitor')
  let last = 0
  for (const [at, seconds] of travelSequence()) {
    assert.ok(at > last && seconds > 0)
    assert.equal(walkTime(at, last), walkTime(last, at))
    last = at
  }
  assert.equal(last, moments.at(-1).at)
  for (let i = 0; i <= 100; i++) {
    const p = i / 100
    assert.ok(Math.abs(travelEase(p) + travelEase(1 - p) - 1) < 1e-10)
  }
})

test('Email remains a local draft with correctly escaped Unicode and URL delimiters', () => {
  const letter = 'أهلًا & hello?\n#skills + 100%'
  const body = composeMessage('Sami', 'work together', letter, 'sami@example.org')
  const url = new URL(draftLink('mailto:hello@sulejman.dev', 'عرض & سؤال', body))
  assert.equal(url.protocol, 'mailto:')
  assert.equal(url.pathname, 'hello@sulejman.dev')
  assert.equal(url.searchParams.get('subject'), 'عرض & سؤال')
  assert.equal(url.searchParams.get('body'), body)
  assert.ok(body.includes(letter))
  assert.ok(body.includes('sami@example.org'))
  assert.equal(url.hash, '')
})

test('Every delivery preview still lands in its labeled shot', () => {
  assert.equal(journey.length, 11)
  assert.equal(stills.length, journey.length)
  for (const [i, t] of stills.entries())
    assert.equal(
      journey.findLastIndex(([start]) => t >= start),
      i,
    )
  assert.equal(stills.at(-1), duration)
  assert.match(journey.at(-1)[2], /No email was sent/)
})
