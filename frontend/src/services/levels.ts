// The five Pulse levels and their colours: the same hues as the badge (backend/app/level.py) and
// MemberLevel.tsx. The bright shades are too pale on the cream page (contrast 1.5 to 2.9), so light
// pages get the deeper shade and dark pages the bright one.
export const LEVELS = [
  { name: 'Listed', fill: 'fill-[#6b7280] dark:fill-[#9ca3af]', stroke: 'stroke-[#6b7280] dark:stroke-[#9ca3af]', swatch: 'bg-[#6b7280] dark:bg-[#9ca3af]', text: 'text-[#6b7280] dark:text-[#9ca3af]' },
  { name: 'Spark', fill: 'fill-[#b45309] dark:fill-[#f59e0b]', stroke: 'stroke-[#b45309] dark:stroke-[#f59e0b]', swatch: 'bg-[#b45309] dark:bg-[#f59e0b]', text: 'text-[#b45309] dark:text-[#f59e0b]' },
  { name: 'Pulse', fill: 'fill-[#2563eb] dark:fill-[#3b82f6]', stroke: 'stroke-[#2563eb] dark:stroke-[#3b82f6]', swatch: 'bg-[#2563eb] dark:bg-[#3b82f6]', text: 'text-[#2563eb] dark:text-[#3b82f6]' },
  { name: 'Beacon', fill: 'fill-[#7c3aed] dark:fill-[#a78bfa]', stroke: 'stroke-[#7c3aed] dark:stroke-[#a78bfa]', swatch: 'bg-[#7c3aed] dark:bg-[#a78bfa]', text: 'text-[#7c3aed] dark:text-[#a78bfa]' },
  { name: 'Nova', fill: 'fill-[#0f766e] dark:fill-[#2dd4bf]', stroke: 'stroke-[#0f766e] dark:stroke-[#2dd4bf]', swatch: 'bg-[#0f766e] dark:bg-[#2dd4bf]', text: 'text-[#0f766e] dark:text-[#2dd4bf]' },
]

export function levelStyle(name: string | null | undefined) {
  return LEVELS.find((level) => level.name === name) ?? LEVELS[0]
}
