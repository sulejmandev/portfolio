export const composeMessage = (sender: string, topic: string, letter: string, reply: string) =>
  [
    'Hey Sulejman,',
    sender ? `I’m ${sender}${topic ? ` and I’d like to ${topic}` : ''}.` : '',
    letter,
    reply ? `Reach me at ${reply}.` : '',
  ]
    .filter(Boolean)
    .join('\r\n\r\n')

export function draftLink(recipient: string, subject: string, body: string) {
  return `${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
