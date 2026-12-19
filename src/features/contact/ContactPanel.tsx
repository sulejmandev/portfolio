import { useForm } from '@tanstack/react-form'
import { useEffect, useRef, useState } from 'react'
import { z } from 'zod'
import cv from '../../../assets/Sulejman-CV.pdf'
import { composeMessage, draftLink } from './message.ts'

type Props = { play: (external: boolean) => void }
const recipient = 'mailto:hello@sulejman.dev'
const defaultNote = 'Review and send in your email app.'
const titles = [
  'Let’s work together',
  'Let’s work together',
  'A job opportunity',
  'A project to discuss',
  'Hello, Sulejman',
]
const schema = z.object({
  subject: z.string().trim().min(1).max(100),
  sender: z.string().trim().min(1).max(70),
  topic: z.string().min(1),
  letter: z.string().trim().min(1).max(1200),
  reply: z.string().trim().min(1).max(160),
})
function message(value: z.infer<typeof schema>) {
  return composeMessage(value.sender.trim(), value.topic, value.letter.trim(), value.reply.trim())
}
function Composer({ play }: Props) {
  const [note, setNote] = useState(defaultNote)
  const timer = useRef<number | undefined>(undefined)
  const lastSubject = useRef(titles[0])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const form = useForm({
    defaultValues: { subject: titles[0], sender: '', topic: '', letter: '', reply: '' },
    validators: { onSubmit: schema },
    onSubmitInvalid: ({ formApi }) => {
      const result = schema.safeParse(formApi.state.values)
      if (result.success) return
      const input = document.getElementById(
        String(result.error.issues[0].path[0]),
      ) as HTMLInputElement
      input.setCustomValidity('Please enter some text.')
      input.reportValidity()
    },
    onSubmit: ({ value }) => {
      const link = draftLink(recipient, value.subject.trim(), message(value))
      play(true)
      window.location.href = link
    },
  })
  function updateTopic(index: number) {
    const subject = form.getFieldValue('subject')
    if (!subject.trim() || subject === lastSubject.current) {
      form.setFieldValue('subject', titles[index])
      const field = document.getElementById('subject') as HTMLInputElement
      field.setCustomValidity('')
    }
    lastSubject.current = titles[index]
  }
  async function copy() {
    const values = form.state.values
    const text = `${values.subject.trim()}\n\n${message(values)}`
    let copied = false
    try {
      await navigator.clipboard.writeText(text)
      copied = true
    } catch {
      const tmp = document.createElement('textarea')
      tmp.style.cssText = 'position:absolute;opacity:0;inset:0'
      tmp.value = text
      document.getElementById('compose')?.append(tmp)
      tmp.select()
      try {
        copied = document.execCommand('copy')
      } catch {}
      tmp.remove()
    }
    setNote(copied ? 'Draft copied.' : 'Select your message to copy it.')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNote(defaultNote), 5200)
  }
  return (
    <form
      id="compose"
      aria-label="Draft an email"
      autoComplete="on"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <div className="mailbar">
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="m3 6 9 7 9-7" />
        </svg>
        <strong>New message</strong>
        <button
          type="button"
          id="preview-flight"
          onClick={() => play(false)}
          title="Follow a sample message from this desk to the database"
        >
          <svg viewBox="0 0 14 14" fill="currentColor" width="12" height="12" aria-hidden="true">
            <path d="M2 1v12l10-6z" />
          </svg>
          Preview delivery
        </button>
      </div>
      <div className="mailbody">
        <div className="address">
          <span>To</span>
          <a id="recipient" href={recipient}>
            hello@sulejman.dev
          </a>
        </div>
        <label htmlFor="subject" className="address">
          <span>Subject</span>
          <form.Field name="subject">
            {(field) => (
              <input
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => {
                  event.currentTarget.setCustomValidity('')
                  field.handleChange(event.currentTarget.value)
                }}
                name="subject"
                id="subject"
                maxLength={100}
                required
              />
            )}
          </form.Field>
        </label>
        <div className="letter">
          <p>Hey Sulejman,</p>
          <div className="sentence">
            <label htmlFor="sender">
              I’m
              <form.Field name="sender">
                {(field) => (
                  <input
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => {
                      event.currentTarget.setCustomValidity('')
                      field.handleChange(event.currentTarget.value)
                    }}
                    id="sender"
                    aria-label="Your name"
                    autoComplete="name"
                    name="name"
                    placeholder="Your name"
                    maxLength={70}
                    dir="auto"
                    required
                  />
                )}
              </form.Field>
            </label>
            <label htmlFor="topic">
              and I’d like to
              <form.Field name="topic">
                {(field) => (
                  <select
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => {
                      event.currentTarget.setCustomValidity('')
                      field.handleChange(event.currentTarget.value)
                      updateTopic(event.currentTarget.selectedIndex)
                    }}
                    id="topic"
                    aria-label="Choose a topic"
                    name="topic"
                    required
                  >
                    <option value="" disabled>
                      choose a topic
                    </option>
                    <option value="work together">work together</option>
                    <option value="offer you a role">offer you a role</option>
                    <option value="discuss a project">discuss a project</option>
                    <option value="say hello">say hello</option>
                  </select>
                )}
              </form.Field>
            </label>
          </div>
          <form.Field name="letter">
            {(field) => (
              <textarea
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => {
                  event.currentTarget.setCustomValidity('')
                  field.handleChange(event.currentTarget.value)
                }}
                id="letter"
                name="message"
                rows={3}
                dir="auto"
                aria-label="Message"
                maxLength={1200}
                placeholder="Write your message here…"
                required
              ></textarea>
            )}
          </form.Field>
          <label htmlFor="reply" className="reply">
            Reach me at
            <form.Field name="reply">
              {(field) => (
                <input
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    event.currentTarget.setCustomValidity('')
                    field.handleChange(event.currentTarget.value)
                  }}
                  id="reply"
                  type="email"
                  name="email"
                  autoComplete="email"
                  maxLength={160}
                  placeholder="your@email.com"
                  aria-label="Your email"
                  required
                />
              )}
            </form.Field>
          </label>
        </div>
      </div>
      <div className="mail-actions">
        <button
          type="button"
          id="copy-draft"
          onClick={copy}
          title="Copy draft"
          aria-label="Copy draft"
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <rect x="8" y="8" width="13" height="13" rx="2" />
            <path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1" />
          </svg>
        </button>
        <span role="status" id="mail-note">
          {note}
        </span>
        <button type="submit" id="open-draft">
          Open email app
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeWidth="1.85"
            fill="none"
            aria-hidden="true"
          >
            <path d="M2 10 22 2l-8 20-3-9zM11 13 22 2" />
          </svg>
        </button>
      </div>
    </form>
  )
}
export function Contact({ play }: Props) {
  return (
    <>
      <section id="contact-view" aria-label="Contact Sulejman" inert>
        <div className="contact-copy">
          <div className="eyebrow">
            <span></span>Contact · Irbid
          </div>
          <h2 id="contact-title">
            Let’s build
            <br />
            something
            <br />
            together<span className="period">.</span>
          </h2>
          <div className="details">
            <a href="https://github.com/sulejmandev" target="_blank" rel="noopener">
              GitHub <span>↗</span>
            </a>
            <a href="https://www.linkedin.com/in/sulejmandev/" target="_blank" rel="noopener">
              LinkedIn <span>↗</span>
            </a>
            <a href={cv} download="Sulejman-CV.pdf">
              CV <span>↓</span>
            </a>
          </div>
        </div>
        <Composer play={play} />
      </section>
      <aside id="delivery" hidden aria-label="Message journey simulation">
        <div className="route-copy">
          <span className="demo-mark">Simulation · No data sent</span>
          <div aria-live="polite" aria-atomic="true">
            <h2 id="route-title">Message</h2>
            <p id="route-caption"></p>
          </div>
        </div>
        <div className="route-buttons">
          <button type="button" id="step-prev" aria-label="Previous shot" title="Previous shot">
            ←
          </button>
          <button type="button" id="play-delivery">
            Play
          </button>
          <button type="button" id="step-next" aria-label="Next shot" title="Next shot">
            →
          </button>
          <button type="button" id="skip-delivery">
            Skip
          </button>
        </div>
      </aside>
      <button type="button" id="back-to-draft" hidden>
        ← Back to draft
      </button>
    </>
  )
}
