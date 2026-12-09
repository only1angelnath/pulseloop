import { Sparkles } from 'lucide-react'

export interface LevelAxis {
  key: string
  label: string
  level: number
  max: number
  value: number
  unit: string
  next: string | null
}

export interface LevelData {
  known: boolean
  points: number
  max: number
  name: string
  axes: LevelAxis[]
}

// Same colours as the card badge in the backend (backend/app/level.py).
const colours: Record<string, string> = {
  Listed: '#9ca3af',
  Spark: '#f59e0b',
  Pulse: '#3b82f6',
  Beacon: '#a78bfa',
  Nova: '#2dd4bf',
}

const ladder = [
  { name: 'Listed', points: '0' },
  { name: 'Spark', points: '1 to 2' },
  { name: 'Pulse', points: '3 to 5' },
  { name: 'Beacon', points: '6 to 7' },
  { name: 'Nova', points: '8 to 9' },
]

function Pips({ level, max, colour }: { level: number; max: number; colour: string }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`${level} of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: i < level ? colour : 'rgba(120,120,120,0.28)' }}
        />
      ))}
    </div>
  )
}

// `level` is missing while the site is newer than the backend, so treat it like null.
function MemberLevel({ level }: { level?: LevelData | null }) {
  const ready = !!level && level.known
  const colour = (level && colours[level.name]) || colours.Listed

  return (
    <section className="mt-12">
      <div className="mb-7">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#315BFF] dark:text-[#8EA7FF]">
          Level
        </span>

        <h2 className="mt-2 text-2xl font-bold md:text-3xl">Pulse level</h2>

        <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
          Earned from real use, vouches and check-ins. It is also what the badge for your own site shows.
        </p>
      </div>

      {ready && level ? (
        <div className="rounded-2xl border border-[#e4d8c5] bg-white/40 p-6 dark:border-white/10 dark:bg-white/[0.03] md:p-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl"
                style={{ backgroundColor: `${colour}22` }}
              >
                <Sparkles size={30} style={{ color: colour }} />
              </div>

              <div>
                <p className="text-xs text-[#77766C] dark:text-[#B8BECA]">Current level</p>
                <p className="text-4xl font-bold tracking-tight" style={{ color: colour }}>
                  {level.name}
                </p>
                <p className="mt-1 text-sm text-[#77766C] dark:text-[#B8BECA]">
                  {level.points} of {level.max} points
                </p>
              </div>
            </div>

            <div className="w-full space-y-5 md:max-w-md">
              {level.axes.map((axis) => (
                <div key={axis.key}>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-bold">{axis.label}</p>
                    <Pips level={axis.level} max={axis.max} colour={colour} />
                  </div>

                  <p className="mt-1 text-xs text-[#77766C] dark:text-[#B8BECA]">
                    {axis.value.toLocaleString()} {axis.unit}
                    {axis.next ? `. Next: ${axis.next}.` : '. Top level.'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-[#e4d8c5] pt-5 dark:border-white/10">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#77766C] dark:text-[#B8BECA]">
              {ladder.map((step) => (
                <span key={step.name} className={step.name === level.name ? 'font-bold' : ''}>
                  <span style={{ color: colours[step.name] }}>●</span> {step.name} ({step.points})
                </span>
              ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#77766C] dark:text-[#B8BECA]">
              Usage counts different wallets that called the realm in the last 30 days, not the deployer or our team. Trust counts vouches, and the higher steps need vouches from other members. Any wallet can vouch, so treat trust as a community signal, not proof.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#252B25]/20 bg-white/20 px-6 py-12 text-center dark:border-white/15 dark:bg-white/[0.02]">
          <Sparkles size={27} className="mx-auto text-[#315BFF] dark:text-[#8EA7FF]" />

          <p className="mt-4 font-bold">Level not ready</p>

          <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
            The first scan of this realm has not finished yet. Try again in a moment.
          </p>
        </div>
      )}
    </section>
  )
}

export default MemberLevel
