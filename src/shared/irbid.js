// In the map's metre coordinates this street runs south past (-4219,-62710).
// In the storefront scene +X points south, and the centre line is at Z=4.7.
export const avenueOrigin = { x: -4219, z: -62710, centre: 4.7 }

// Final view above the café. Both renderers use the same lens and pose.
export const streetExit = (portrait) => [
  [147.1, 45.85, 8.12],
  [56.7, 3.15, 1.41],
  portrait ? 61 : 55,
]

export function streetMap({ buildings, roads }) {
  const { x, z, centre } = avenueOrigin
  function local(records, radius) {
    const result = []
    for (const [value, points] of records) {
      const a = []
      let close = false
      for (let j = 0; j < points.length; j += 2) {
        const south = points[j + 1] - z,
          west = x - points[j] + centre
        if (south * south + west * west < radius * radius) close = true
        a.push(south, west)
      }
      if (close) result.push([value, a])
    }
    return result
  }
  return { buildings: local(buildings, 1100), roads: local(roads, 1250) }
}
