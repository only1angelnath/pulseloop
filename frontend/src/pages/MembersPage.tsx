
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
} from 'lucide-react'
import { api } from '../services/api'

interface Member {
  path: string
  title: string
  kind: string
  description: string | null
  url: string
}

function extractMembers(payload: unknown): Member[] {
  if (Array.isArray(payload)) {
    return payload as Member[]
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>

    const candidates = [
      record.members,
      record.items,
      record.results,
      record.data,
    ]

    for (const candidate of candidates) {
      if (Array.isArray(candidate)) {
        return candidate as Member[]
      }
    }
  }

  return []
}

function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  useEffect(() => {
    const controller = new AbortController()

    async function loadMembers() {
      try {
        setLoading(true)
        setError('')

        const response = await api.get<unknown>(
          '/v1/members',
          { signal: controller.signal }
        )

        setMembers(extractMembers(response.data))
      } catch (err) {
        if (controller.signal.aborted) return

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load members. Please try again.'
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadMembers()

    return () => controller.abort()
  }, [])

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

    return members.filter((member) => {
      const matchesCategory =
        activeCategory === 'All' ||
        member.kind === activeCategory

      const matchesSearch =
        !query ||
        member.title?.toLowerCase().includes(query) ||
        member.description?.toLowerCase().includes(query) ||
        member.kind?.toLowerCase().includes(query) ||
        member.path?.toLowerCase().includes(query)

      return matchesCategory && matchesSearch
    })
  }, [members, search, activeCategory])

  function clearSearch() {
    setSearch('')
    setActiveCategory('All')
  }

  return (
    <main className="min-h-screen bg-[#F0E3CE] px-5 pb-24 pt-32 text-[#252B25] transition-colors duration-300 dark:bg-[#111827] dark:text-white sm:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#315BFF]">
            <Users size={17} />
            <span>THE PULSELOOP NETWORK</span>
          </div>

          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                Discover your
                <span className="text-[#315BFF]"> network.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-[#666773] dark:text-[#B8BECA] sm:text-lg">
                Explore connected realms, discover interesting members,
                and see how the PulseLoop network is growing.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#252B25]/10 bg-white/40 px-5 py-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#315BFF]/10 text-[#315BFF]">
                <Users size={21} />
              </div>
              <div>
                <p className="text-2xl font-extrabold">
                  {loading ? '—' : members.length}
                </p>
                <p className="text-xs font-medium text-[#77766C] dark:text-[#8995A8]">
                  Registered members
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Search and filters */}
        <section className="mb-9">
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
                {category}
              </button>
            ))}
          </div>
        </section>

        {/* Results heading */}
        <div className="mb-5 flex items-center justify-between border-b border-[#252B25]/10 pb-4 dark:border-white/10">
          <p className="text-sm font-bold">
            {loading
              ? 'Loading members...'
              : `${filteredMembers.length} ${filteredMembers.length === 1 ? 'member' : 'members'} found`}
          </p>

          {(search || activeCategory !== 'All') && (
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
              onClick={() => window.location.reload()}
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

            {(search || activeCategory !== 'All') && (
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
                className="group flex min-h-[245px] flex-col rounded-2xl border border-[#252B25]/10 bg-white/45 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#315BFF]/40 hover:bg-white/75 dark:border-white/10 dark:bg-white/[0.035] dark:hover:bg-white/[0.07]"
              >
                <div className="mb-6 flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#315BFF]/10 text-[#315BFF] transition group-hover:bg-[#315BFF] group-hover:text-white">
                    <Globe2 size={22} />
                  </div>

                  {member.kind && (
                    <span className="rounded-full bg-[#315BFF]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#315BFF] dark:text-[#8EA7FF]">
                      {member.kind}
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-extrabold tracking-tight">
                  {member.title || 'Untitled member'}
                </h2>

                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-[#666773] dark:text-[#B8BECA]">
                  {member.description || 'Explore this member and learn more about their realm.'}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-[#252B25]/10 pt-4 dark:border-white/10">
                  <span className="max-w-[65%] truncate text-xs text-[#77766C] dark:text-[#8995A8]">
                    {member.path}
                  </span>

                  <Link
                    to={`/member?path=${encodeURIComponent(member.path)}`}
                    className="inline-flex items-center gap-2 text-xs font-extrabold text-[#315BFF] transition group-hover:gap-3 dark:text-[#8EA7FF]"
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
          <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl bg-[#315BFF] px-6 py-7 text-white sm:flex-row sm:px-8">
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
