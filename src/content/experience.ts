type Job = {
  at: number
  anchor: [number, number]
  illustratedHeight?: number
  yaw: number
  place: string
  city: 'Irbid' | 'Amman'
  company: string
  role: string
  period: string
  summary: string
} & ({ sample: true; area: string; landmark?: never } | { landmark: true; sample?: never })

// The map locations are symbolic. Keep dates empty until confirmed.
export const jobs: Job[] = [
  {
    at: 2.18,
    anchor: [-4055, -63295],
    illustratedHeight: 36,
    yaw: -0.64,
    place: 'Hayat Irbid Circle',
    city: 'Irbid',
    company: 'Hilltop Compute',
    role: 'Software Engineer',
    period: '',
    sample: true,
    area: 'Deployment',
    summary:
      'On my own Linux server, I deploy services with Docker Compose and Coolify, then check their logs, connections and health endpoints.',
  },
  {
    at: 3.36,
    anchor: [-497, 153],
    yaw: 1.09,
    place: 'Al Abdali',
    city: 'Amman',
    company: 'Cedar Byte',
    role: 'Software Engineer',
    period: '',
    sample: true,
    area: 'Identity systems',
    summary:
      'I moved user accounts into a dedicated authentication database so multiple applications could use one sign-in service.',
  },
  {
    at: 3.78,
    anchor: [-4456, -1449],
    illustratedHeight: 34,
    yaw: 0.59,
    place: 'Mecca St',
    city: 'Amman',
    company: 'Olive Circuit',
    role: 'Backend Developer',
    period: '',
    sample: true,
    area: 'Commerce',
    summary:
      'I designed the ownership checks that keep one seller from changing another seller’s catalog.',
  },
  {
    at: 4.2,
    anchor: [-3683, -3201],
    illustratedHeight: 32,
    yaw: 0.28,
    place: 'Gardens St',
    city: 'Amman',
    company: 'Stone Arch Labs',
    role: 'API Developer',
    period: '',
    sample: true,
    area: 'Service architecture',
    summary:
      'I reorganized the NestJS gateway by feature. Existing clients kept their routes and access checks.',
  },
  {
    at: 4.62,
    anchor: [-1881, -243],
    illustratedHeight: 27,
    yaw: -0.64,
    place: 'Wadi Saqra',
    city: 'Amman',
    company: 'GoldenTik',
    role: 'Arar Street',
    period: '',
    landmark: true,
    summary: 'Near Manaseer, just down the road from the Wadi Saqra traffic lights.',
  },
]

export const towns: [name: string, x: number, z: number][] = [
  ['Amman', 1413, 1159],
  ['Al Salt', -17190, -8563],
  ['Al Mastaba', -4995, -24930],
  ['Jerash', -755, -35467],
  ['Ajloun', -14823, -41144],
  ['Irbid', -5638, -65950],
]
