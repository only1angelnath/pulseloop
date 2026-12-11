
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  Globe2,
  Search,
  Users,
  RefreshCw,
  X,
  Activity,
  ShieldCheck,
  HeartPulse,
  Heart,
  Zap,
} from 'lucide-react'
import { api } from '../services/api'
import { LEVELS, levelStyle } from '../services/levels'
import { kindLabel } from '../services/realm'
import OwnerPanel from '../components/OwnerPanel'

interface MemberActivity {
  calls30d: number
  callers30d: number
}

interface MemberPulse {
  vouches: number
  alive: boolean
}

interface MemberLevelInfo {
  name: string
  points: number
  max?: number
  known: boolean
}

interface Member {
  path: string
  title: string
  kind: string
  description: string | null
  url: string
  activity: MemberActivity | null
  pulse: MemberPulse | null
  // Missing while the site is newer than the backend.
  level?: MemberLevelInfo | null
}

interface MembersResponse {
  count: number
  updatedAt: string
  members: Member[]
}

function formatNumber(value: number | undefined) {
  return (value ?? 0).toLocaleString()
}

type SortKey = 'ring' | 'level' | 'calls' | 'vouches' | 'name'

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'ring', label: 'Ring order' },
  { key: 'level', label: 'Highest level' },
  { key: 'calls', label: 'Most calls' },
  { key: 'vouches', label: 'Most vouches' },
  { key: 'name', label: 'Name A to Z' },
]

const chipIdle =
  'border border-[#252B25]/10 bg-white/35 text-[#666773] hover:border-[#315BFF]/40 hover:text-[#315BFF] dark:border-white/10 dark:bg-white/[0.03] dark:text-[#B8BECA] dark:hover:text-[#8EA7FF]'

// Members that are not scored yet sort below every scored one.
function levelPoints(member: Member): number {
  return member.level?.known ? member.level.points : -1
}

function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [activeLevel, setActiveLevel] = useState('All')
  const [aliveOnly, setAliveOnly] = useState(false)
  const [sortBy, setSortBy] = useState<SortKey>('ring')

  const [reloadKey, setReloadKey] = useState(0)

  // The first state change happens after the request answers, so it is safe in an effect.
  useEffect(() => {
    let cancelled = false

    api
      .get<MembersResponse>('/v1/members')
      .then((response) => {
        if (cancelled) return
        setMembers(response.data.members ?? [])
        setError('')
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Unable to load members. Please try again.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // The retry button.
  function loadMembers() {
    setLoading(true)
    setError('')
    setReloadKey((key) => key + 1)
  }

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(
        members
          .map((member) => member.kind)
          .filter(Boolean)
      )
    )

    return ['All', ...unique]
  }, [members])

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase()

    const shown = members.filter((member) => {
      const matchesCategory = activeCategory === 'All' || member.kind === activeCategory
      const matchesLevel = activeLevel === 'All' || member.level?.name === activeLevel
      const matchesAlive = !aliveOnly || member.pulse?.alive === true

      const matchesSearch =
        !query ||
        member.title?.toLowerCase().includes(query) ||
        member.kind?.toLowerCase().includes(query) ||
        member.path?.toLowerCase().includes(query)

      return matchesCategory && matchesLevel && matchesAlive && matchesSearch
    })

    // Array.sort is stable, so members that tie keep the ring order.
    const byName = (member: Member) => (member.title || member.path).toLowerCase()
    if (sortBy === 'level') shown.sort((a, b) => levelPoints(b) - levelPoints(a))
    if (sortBy === 'calls') shown.sort((a, b) => (b.activity?.calls30d ?? 0) - (a.activity?.calls30d ?? 0))
    if (sortBy === 'vouches') shown.sort((a, b) => (b.pulse?.vouches ?? 0) - (a.pulse?.vouches ?? 0))
    if (sortBy === 'name') shown.sort((a, b) => byName(a).localeCompare(byName(b)))

    return shown
  }, [members, search, activeCategory, activeLevel, aliveOnly, sortBy])

  const aliveMembers = members.filter(
    (member) => member.pulse?.alive
  ).length

  const totalVouches = members.reduce(
    (total, member) => total + (member.pulse?.vouches ?? 0),
    0
  )

  const filtersActive = search !== '' || activeCategory !== 'All' || activeLevel !== 'All' || aliveOnly

  function clearSearch() {
    setSearch('')
    setActiveCategory('All')
    setActiveLevel('All')
    setAliveOnly(false)
  }

  return (
    <main className="min-h-screen bg-[#F0E3CE] px-5 pb-24 pt-28 text-[#252B25] transition-colors duration-300 dark:bg-[#111827] dark:text-white sm:px-8 sm:pt-32">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#315BFF]">
            <Users size={17} />
            <span>THE PULSELOOP NETWORK</span>
          </div>

          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                Explore the
                <span className="text-[#315BFF]"> loop.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-[#666773] dark:text-[#B8BECA] sm:text-lg">
                Every realm in the loop, how active it is, and who has vouched for it.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#252B25]/10 bg-white/40 px-5 py-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#315BFF]/10 text-[#315BFF]">
                <Users size={21} />
              </div>

              <div>
                <p className="text-2xl font-extrabold tabular-nums">
                  {loading ? '—' : formatNumber(members.length)}
                </p>
                <p className="text-xs font-medium text-[#77766C] dark:text-[#8995A8]">
                  Registered members
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        <OwnerPanel />

        {/* Network overview */}
        <section className="mb-12">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">
                Network overview
              </h2>
              <p className="mt-1 text-sm text-[#77766C] dark:text-[#8995A8]">
                Live information from the PulseLoop API
              </p>
            </div>

            <button
              onClick={loadMembers}
              disabled={loading}
              aria-label="Refresh network data"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#252B25]/10 bg-white/50 text-[#315BFF] transition hover:bg-white disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04]"
            >
              <RefreshCw
                size={17}
                className={loading ? 'animate-spin' : ''}
              />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#252B25]/10 bg-white/45 p-4 dark:border-white/10 dark:bg-white/[0.035] sm:p-5">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#315BFF]/10 text-[#315BFF]">
                <Users size={19} />
              </div>
              <p className="text-2xl font-extrabold tabular-nums">
                {loading ? '—' : formatNumber(members.length)}
              </p>
              <p className="mt-1 text-xs text-[#77766C] dark:text-[#8995A8]">
                Registered realms
              </p>
            </div>

            <div className="rounded-2xl border border-[#252B25]/10 bg-white/45 p-4 dark:border-white/10 dark:bg-white/[0.035] sm:p-5">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <HeartPulse size={19} />
              </div>
              <p className="text-2xl font-extrabold tabular-nums">
                {loading ? '—' : formatNumber(aliveMembers)}
              </p>
              <p className="mt-1 text-xs text-[#77766C] dark:text-[#8995A8]">
                Alive members
              </p>
            </div>

            <div className="rounded-2xl border border-[#252B25]/10 bg-white/45 p-4 dark:border-white/10 dark:bg-white/[0.035] sm:p-5">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600">
                <ShieldCheck size={19} />
              </div>
              <p className="text-2xl font-extrabold tabular-nums">
                {loading ? '—' : formatNumber(totalVouches)}
              </p>
              <p className="mt-1 text-xs text-[#77766C] dark:text-[#8995A8]">
                Total vouches
              </p>
            </div>

            <div className="rounded-2xl border border-[#252B25]/10 bg-white/45 p-4 dark:border-white/10 dark:bg-white/[0.035] sm:p-5">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600">
                <Activity size={19} />
              </div>
              <p className="text-2xl font-extrabold tabular-nums">
                {loading
                  ? '—'
                  : formatNumber(
                      members.reduce(
                        (total, member) =>
                          total + (member.activity?.calls30d ?? 0),
                        0
                      )
                    )}
              </p>
              <p className="mt-1 text-xs text-[#77766C] dark:text-[#8995A8]">
                Calls in 30 days
              </p>
            </div>
          </div>
        </section>

        {/* Search and filters */}
        <section className="mb-9">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold tracking-tight">
              Explore members
            </h2>
            <p className="mt-1 text-sm text-[#77766C] dark:text-[#8995A8]">
              Find realms and see their activity across the network.
            </p>
          </div>

          <div className="relative mb-5">
            <Search
              size={19}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-[#77766C] dark:text-[#8995A8]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search members, realms or categories..."
              className="h-14 w-full rounded-2xl border border-[#252B25]/10 bg-white/65 pl-14 pr-12 text-sm text-[#252B25] outline-none transition placeholder:text-[#92918A] focus:border-[#315BFF] focus:ring-4 focus:ring-[#315BFF]/10 dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-[#8995A8]"
            />

            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#77766C] transition hover:bg-black/5 dark:text-[#8995A8] dark:hover:bg-white/10"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-4 py-2.5 text-xs font-bold transition ${
                  activeCategory === category
                    ? 'bg-[#315BFF] text-white'
                    : 'border border-[#252B25]/10 bg-white/35 text-[#666773] hover:border-[#315BFF]/40 hover:text-[#315BFF] dark:border-white/10 dark:bg-white/[0.03] dark:text-[#B8BECA] dark:hover:text-[#8EA7FF]'
                }`}
              >
                {category === 'All' ? 'All' : kindLabel(category)}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAliveOnly((value) => !value)}
              aria-pressed={aliveOnly}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition ${
                aliveOnly ? 'bg-emerald-600 text-white' : chipIdle
              }`}
            >
              <HeartPulse size={14} />
              Alive only
            </button>

            {LEVELS.map((level) => (
              <button
                key={level.name}
                type="button"
                onClick={() => setActiveLevel(activeLevel === level.name ? 'All' : level.name)}
                aria-pressed={activeLevel === level.name}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition ${
                  activeLevel === level.name ? 'bg-[#315BFF] text-white' : chipIdle
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${level.swatch}`} />
                {level.name}
              </button>
            ))}

            <label className="ml-auto flex items-center gap-2 text-xs font-bold text-[#666773] dark:text-[#B8BECA]">
              Sort by
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortKey)}
                className="h-10 rounded-full border border-[#252B25]/10 bg-white/55 px-4 text-xs font-bold text-[#252B25] outline-none transition focus:border-[#315BFF] dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:[color-scheme:dark]"
              >
                {SORTS.map((sort) => (
                  <option key={sort.key} value={sort.key}>
                    {sort.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {/* Results heading */}
        <div className="mb-5 flex items-center justify-between border-b border-[#252B25]/10 pb-4 dark:border-white/10">
          <p className="text-sm font-bold">
            {loading
              ? 'Loading members...'
              : `${filteredMembers.length} ${
                  filteredMembers.length === 1 ? 'member' : 'members'
                } found`}
          </p>

          {filtersActive && (
            <button
              onClick={clearSearch}
              className="text-xs font-bold text-[#315BFF] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl border border-[#252B25]/10 bg-white/30 p-6 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div className="mb-6 h-12 w-12 rounded-xl bg-[#252B25]/10 dark:bg-white/10" />
                <div className="mb-3 h-5 w-2/3 rounded bg-[#252B25]/10 dark:bg-white/10" />
                <div className="mb-2 h-3 w-full rounded bg-[#252B25]/10 dark:bg-white/10" />
                <div className="h-3 w-1/2 rounded bg-[#252B25]/10 dark:bg-white/10" />
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-12 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
              <RefreshCw size={21} />
            </div>

            <h2 className="text-lg font-extrabold">
              Couldn't load members
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-[#666773] dark:text-[#B8BECA]">
              {error}. Make sure the backend is running and try again.
            </p>

            <button
              onClick={loadMembers}
              className="mt-6 rounded-xl bg-[#315BFF] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2448D8]"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredMembers.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#252B25]/20 px-6 py-16 text-center dark:border-white/15">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#315BFF]/10 text-[#315BFF]">
              <Users size={25} />
            </div>

            <h2 className="text-xl font-extrabold">
              {members.length === 0
                ? 'No members yet'
                : 'No matching members'}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#666773] dark:text-[#B8BECA]">
              {members.length === 0
                ? 'There are no registered members to display yet.'
                : 'Try another search or clear your filters to see more members.'}
            </p>

            {filtersActive && (
              <button
                onClick={clearSearch}
                className="mt-5 text-sm font-bold text-[#315BFF] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Member cards */}
        {!loading && !error && filteredMembers.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMembers.map((member, index) => (
              <motion.article
                key={member.path}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index * 0.05, 0.3),
                }}
                className="group relative flex min-h-[300px] cursor-pointer flex-col rounded-2xl border border-[#252B25]/10 bg-white/45 p-5 transition duration-300 hover:-translate-y-1 hover:border-[#315BFF]/40 hover:bg-white/75 dark:border-white/10 dark:bg-white/[0.035] dark:hover:bg-white/[0.07] sm:p-6"
              >
                <div className="mb-5 flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#315BFF]/10 text-[#315BFF] transition group-hover:bg-[#315BFF] group-hover:text-white">
                    <Globe2 size={22} />
                  </div>

                  <div className="flex max-w-[62%] flex-col items-end gap-1.5">
                    {member.level && (
                      <span
                        title={
                          member.level.known
                            ? `${member.level.points} of ${member.level.max ?? 9} points`
                            : 'Not scored yet'
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full border border-[#252B25]/10 px-3 py-1.5 text-[10px] font-bold dark:border-white/10 ${levelStyle(member.level.name).text}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${levelStyle(member.level.name).swatch}`} />
                        {member.level.known
                          ? `${member.level.name} · ${member.level.points}/${member.level.max ?? 9}`
                          : 'Not scored yet'}
                      </span>
                    )}

                    {member.kind && (
                      <span className="max-w-full truncate rounded-full bg-[#315BFF]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#315BFF] dark:text-[#8EA7FF]">
                        {kindLabel(member.kind)}
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="text-lg font-extrabold tracking-tight">
                  {member.title || 'Untitled member'}
                </h2>

                <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#5F5E54] dark:text-[#B8BECA]">
                  {member.description ||
                    (member.kind === 'listed'
                      ? 'Listed in the loop by its owner.'
                      : 'No description yet.')}
                </p>

                <p className="mt-2 break-all text-xs leading-5 text-[#77766C] dark:text-[#8995A8]">
                  {member.path}
                </p>

                {/* Pulse information */}
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-[#252B25]/[0.04] p-3 dark:bg-white/[0.045]">
                    <div className="flex items-center gap-1.5 text-[#77766C] dark:text-[#8995A8]">
                      <ShieldCheck size={14} />
                      <span className="text-[10px] font-semibold">
                        Vouches
                      </span>
                    </div>
                    <p className="mt-2 text-lg font-extrabold tabular-nums">
                      {member.pulse
                        ? formatNumber(member.pulse.vouches)
                        : '—'}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#252B25]/[0.04] p-3 dark:bg-white/[0.045]">
                    <div className="flex items-center gap-1.5 text-[#77766C] dark:text-[#8995A8]">
                      <Heart size={14} />
                      <span className="text-[10px] font-semibold">
                        Pulse status
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5">
                      {member.pulse ? (
                        <>
                          <span
                            className={`h-2 w-2 rounded-full ${
                              member.pulse.alive
                                ? 'bg-emerald-500'
                                : 'bg-[#999999]'
                            }`}
                          />
                          <span className="text-sm font-bold">
                            {member.pulse.alive ? 'Alive' : 'Inactive'}
                          </span>
                        </>
                      ) : (
                        <span className="text-sm font-bold text-[#77766C] dark:text-[#8995A8]">
                          Unavailable
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Activity information */}
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[#77766C] dark:text-[#8995A8]">
                  <span className="flex items-center gap-1.5">
                    <Zap size={13} />
                    {member.activity
                      ? `${formatNumber(member.activity.calls30d)} calls`
                      : 'Activity unavailable'}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Users size={13} />
                    {member.activity
                      ? `${formatNumber(member.activity.callers30d)} callers`
                      : '—'}
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-end border-t border-[#252B25]/10 pt-4 dark:border-white/10">
                  <Link
                    to={`/member?path=${encodeURIComponent(member.path)}`}
                    className="inline-flex items-center gap-2 text-xs font-extrabold text-[#315BFF] transition after:absolute after:inset-0 after:rounded-2xl after:content-[''] group-hover:gap-3 dark:text-[#8EA7FF]"
                  >
                    View profile
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Bottom note */}
        {!loading && !error && members.length > 0 && (
          <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#315BFF] px-6 py-7 text-white sm:flex-row sm:items-center sm:px-8">
            <div>
              <h3 className="text-lg font-extrabold">
                Your realm belongs in the loop.
              </h3>
              <p className="mt-1 text-sm text-white/75">
                Connect your realm and become part of the network.
              </p>
            </div>

            <Link
              to="/join"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#315BFF] transition hover:bg-white/90"
            >
              Join PulseLoop
              <ArrowUpRight size={17} />
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}

export default MembersPage
