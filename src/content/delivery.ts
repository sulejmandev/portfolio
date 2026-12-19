export const journey: [time: number, label: string, caption: string][] = [
  [0, 'Message', 'A packet leaves the desk.'],
  [1.32, 'Ethernet', 'The cable leads behind the chair.'],
  [2.77, 'Switch', 'The switch forwards the packet.'],
  [3.8, 'Server 01', 'The request enters the server.'],
  [4.68, 'Network interface', 'The packet reaches the network card.'],
  [5.55, 'API', 'The service reads the message.'],
  [6.58, 'Validation', 'Name, email and message checked.'],
  [7.76, 'PostgreSQL', 'A new row in the messages table.'],
  [9.23, 'Commit', 'The sample record is saved.'],
  [10.59, 'Response', 'The result travels back to the desk.'],
  [11.96, 'Preview complete', 'No email was sent or data stored.'],
]
export const duration = 12.25

export const stills = [0.35, 1.82, 3.14, 3.97, 5.16, 6.03, 6.85, 8.85, 9.73, 10.89, duration]
