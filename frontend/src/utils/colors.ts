// Colors chosen for visibility on both light (#f9fafb) and dark (#0f172a) backgrounds.
// All have relative luminance between 0.05–0.30 (WCAG AA contrast on both themes).
const PALETTE = [
  '#dc2626', // red-600
  '#16a34a', // green-600
  '#2563eb', // blue-600
  '#d97706', // amber-600
  '#7c3aed', // violet-600
  '#0891b2', // cyan-600
  '#c026d3', // fuchsia-600
  '#ea580c', // orange-600
]

export function getUserColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0
  }
  return PALETTE[Math.abs(hash) % PALETTE.length]
}
