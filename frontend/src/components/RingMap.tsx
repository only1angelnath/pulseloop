import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Zap } from 'lucide-react'

import { api } from '../services/api'
import { kindLabel } from '../services/realm'

interface RingMember {
  path: string
  title: string
  kind: string
  activity: { calls30d: number; callers30d: number } | null
  pulse: { vouches: number; alive: boolean } | null
}

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; members: RingMember[] }

const SIZE = 400
const CENTRE = SIZE / 2
const RADIUS = 120
const MAX_NODES = 60 // more than this would be unreadable; the rest are on /members
const MAX_LABELLED = 8 // names beside the dots only while there is room for them

function clip(text: string, length: number) {
  const clean = text.replace(/\s+/g, ' ').trim() || '(untitled)'
  return clean.length > length ? `${clean.slice(0, length - 1)}…` : clean
}

function nodeRadius(count: number) {
  if (count <= 12) return 9
  if (count <= 30) return 6
  return 4
}

function position(index: number, count: number) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count
  return {
    angle,
    x: CENTRE + RADIUS * Math.cos(angle),
    y: CENTRE + RADIUS * Math.sin(angle),
  }
}

function RingMap() {
  const navigate = useNavigate()
  const [state, setState] = useState<State>({ status: 'loading' })
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    api
      .get<{ members: RingMember[] }>('/v1/members', { signal: controller.signal })
      .then((response) => {
        setState({ status: 'ready', members: response.data.members ?? [] })
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' })
      })

    return () => controller.abort()
  }, [])

  const all = state.status === 'ready' ? state.members : []
  const shown = all.slice(0, MAX_NODES)
  const hidden = all.length - shown.length
  const radius = nodeRadius(shown.length)
  const labelled = shown.length > 0 && shown.length <= MAX_LABELLED
  const points = shown.map((_, i) => position(i, shown.length))
  const current = active !== null ? shown[active] : undefined

  function open(path: string) {
    navigate(`/member?path=${encodeURIComponent(path)}`)
  }

  return (
    <div className="w-full">
      <div className="relative aspect-square w-full text-[#315BFF] dark:text-[#8EA7FF]">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="absolute inset-0 h-full w-full overflow-visible"
          fill="none"
          role="group"
          aria-label={`The PulseLoop ring, ${all.length} realm${all.length === 1 ? '' : 's'}`}
        >
          <circle
            cx={CENTRE}
            cy={CENTRE}
            r={RADIUS + 38}
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeDasharray="3 8"
          />
          <circle
            cx={CENTRE}
            cy={CENTRE}
            r={RADIUS}
            stroke="currentColor"
            strokeOpacity="0.22"
          />

          {/* Links between neighbours, in ring order */}
          {shown.length >= 2 && (
            <polygon
              points={points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
              stroke="currentColor"
              strokeOpacity="0.5"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          )}

          {shown.map((member, i) => {
            const p = points[i]
            const alive = member.pulse?.alive === true
            const isActive = active === i
            const cos = Math.cos(p.angle)
            const sin = Math.sin(p.angle)
            const anchor = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle'
            const dy = sin > 0.3 ? radius + 16 : sin < -0.3 ? -(radius + 8) : 4
            const dx = anchor === 'start' ? radius + 8 : anchor === 'end' ? -(radius + 8) : 0

            return (
              <g
                key={member.path}
                role="link"
                tabIndex={0}
                aria-label={`${member.title}. ${kindLabel(member.kind)}. ${
                  alive ? 'Checked in during the last 30 days' : 'No recent check-in'
                }. Open its page.`}
                className="cursor-pointer outline-none"
                onClick={() => open(member.path)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    open(member.path)
                  }
                }}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                {/* A larger invisible target so small dots are easy to hit */}
                <circle cx={p.x} cy={p.y} r={Math.max(radius + 8, 14)} fill="transparent" />

                {alive && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={radius + 5}
                    fill="currentColor"
                    fillOpacity="0.18"
                    className="motion-safe:animate-pulse"
                  />
                )}

                {member.kind === 'listed' && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={radius + 4}
                    stroke="currentColor"
                    strokeOpacity="0.8"
                    strokeDasharray="2.5 2.5"
                  />
                )}

                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? radius + 2 : radius}
                  stroke="currentColor"
                  strokeWidth="2"
                  className={alive ? 'fill-current' : 'fill-[#E9DBC5] dark:fill-[#172235]'}
                />

                {labelled && (
                  <text
                    x={p.x + dx}
                    y={p.y + dy}
                    textAnchor={anchor}
                    fontSize="15"
                    fontWeight={isActive ? 700 : 500}
                    className="fill-[#252B25] dark:fill-white"
                  >
                    {clip(member.title, 10)}
                  </text>
                )}
              </g>
            )
          })}
        </svg>

        {/* Centre: the ring itself, or the member being looked at */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-[#315BFF]/25 bg-[#F0E3CE] px-2 text-center text-[#252B25] shadow-[0_15px_60px_rgba(49,91,255,0.15)] dark:bg-[#111827] dark:text-white sm:h-32 sm:w-32">
          {current ? (
            <>
              <span className="line-clamp-2 text-xs font-bold leading-tight">
                {clip(current.title, 28)}
              </span>
              <span className="mt-1 text-[10px] text-[#77766C] dark:text-[#B8BECA]">
                {kindLabel(current.kind)}
              </span>
              <span className="mt-1 text-[10px] font-semibold text-[#315BFF] dark:text-[#8EA7FF]">
                {current.pulse
                  ? `${current.pulse.vouches} vouch${current.pulse.vouches === 1 ? '' : 'es'}`
                  : 'no data yet'}
                {current.pulse?.alive ? ' · alive' : ''}
              </span>
            </>
          ) : (
            <>
              <Zap size={24} className="text-[#315BFF] dark:text-[#8EA7FF]" />
              <span className="mt-1.5 text-xs font-bold tracking-wide">PulseLoop</span>
              <span className="mt-0.5 text-[10px] text-[#77766C] dark:text-[#B8BECA]">
                {state.status === 'loading' && 'Loading the ring'}
                {state.status === 'error' && 'Ring unavailable'}
                {state.status === 'ready' &&
                  (all.length === 0
                    ? 'No members yet'
                    : `${all.length} realm${all.length === 1 ? '' : 's'}`)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Key */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-[#77766C] dark:text-[#8995A8]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-[#315BFF] bg-[#315BFF] dark:border-[#8EA7FF] dark:bg-[#8EA7FF]" />
          Checked in lately
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-[#315BFF] dark:border-[#8EA7FF]" />
          Not yet
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-dashed border-[#315BFF] dark:border-[#8EA7FF]" />
          Listed by owner
        </span>
      </div>

      {state.status === 'error' && (
        <p className="mt-4 text-center text-xs text-[#77766C] dark:text-[#8995A8]">
          The member list could not be loaded. Try again in a moment.
        </p>
      )}

      {hidden > 0 && (
        <p className="mt-4 text-center text-xs text-[#77766C] dark:text-[#8995A8]">
          Showing the first {shown.length}.{' '}
          <Link to="/members" className="font-bold text-[#315BFF] underline dark:text-[#8EA7FF]">
            See all {all.length}
          </Link>
        </p>
      )}
    </div>
  )
}

export default RingMap
