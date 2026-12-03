
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Globe2,
  Users,
  ShieldCheck,
  Settings,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  TrendingUp,
  Clock,
} from 'lucide-react'

import DashboardNavbar from '../components/DashboardNavbar'
import { api } from '../services/api'

interface MemberActivity {
  calls30d: number
  callers30d: number
}

interface MemberPulse {
  vouches: number
  alive: boolean
}

interface Member {
  path: string
  title: string
  url: string
  kind: string
  activity: MemberActivity | null
  pulse: MemberPulse | null
}

interface MembersResponse {
  count: number
  updatedAt: string
  members: Member[]
}

interface RetentionMetric {
  count: number
  month3: number
  month6: number
}

interface NetworkRetention {
  network: string
  countedSince: string
  users: RetentionMetric
  transactions: RetentionMetric
  monthlyActive: RetentionMetric
}

interface NetworkResponse {
  network: string
  realms: string[]
  retention: NetworkRetention | null
}

function formatNumber(value: number) {
  return value.toLocaleString()
}

function formatDate(value: string | null | undefined) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not available'

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function MetricCard({
  label,
  value,
  note,
  icon: Icon,
  delay = 0,
}: {
  label: string
  value: string | number
  note: string
  icon: typeof Activity
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="rounded-2xl border border-[#252B25]/10 bg-white/35 p-5 transition-colors duration-300 dark:border-white/10 dark:bg-white/[0.035]"
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[#77766C] dark:text-[#B8BECA]">
          {label}
        </p>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315BFF]/10 text-[#315BFF] dark:text-[#8EA7FF]">
          <Icon size={19} />
        </div>
      </div>

      <p className="text-3xl font-extrabold tracking-tight">
        {value}
      </p>

      <p className="mt-2 text-[11px] text-[#999487] dark:text-[#8995A8]">
        {note}
      </p>
    </motion.div>
  )
}

function DashboardPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [network, setNetwork] = useState<NetworkResponse | null>(null)
  const [membersLoading, setMembersLoading] = useState(true)
  const [networkLoading, setNetworkLoading] = useState(true)
  const [membersError, setMembersError] = useState('')
  const [networkError, setNetworkError] = useState('')
  const [updatedAt, setUpdatedAt] = useState('')

  const loadDashboard = useCallback(async (signal?: AbortSignal) => {
    setMembersLoading(true)
    setNetworkLoading(true)
    setMembersError('')
    setNetworkError('')

    const membersRequest = api.get<MembersResponse>(
      '/v1/members',
      { signal }
    )

    const networkRequest = api.get<NetworkResponse>(
      '/v1/network',
      { signal }
    )

    const [membersResult, networkResult] = await Promise.allSettled([
      membersRequest,
      networkRequest,
    ])

    if (signal?.aborted) return

    if (membersResult.status === 'fulfilled') {
      setMembers(membersResult.value.data.members ?? [])
      setUpdatedAt(membersResult.value.data.updatedAt ?? '')
    } else {
      setMembersError('Unable to load registered realms. Please try again.')
    }

    if (networkResult.status === 'fulfilled') {
      setNetwork(networkResult.value.data)
    } else {
      setNetworkError('Network statistics are currently unavailable.')
    }

    setMembersLoading(false)
    setNetworkLoading(false)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    loadDashboard(controller.signal)

    return () => controller.abort()
  }, [loadDashboard])

  const totals = useMemo(() => {
    return members.reduce(
      (result, member) => {
        result.calls += member.activity?.calls30d ?? 0
        result.callers += member.activity?.callers30d ?? 0
        result.vouches += member.pulse?.vouches ?? 0

        if (member.pulse?.alive) {
          result.active += 1
        }

        if (member.activity) {
          result.realmsWithActivity += 1
        }

        return result
      },
      {
        calls: 0,
        callers: 0,
        vouches: 0,
        active: 0,
        realmsWithActivity: 0,
      }
    )
  }, [members])

  const realmCount = network?.realms?.length ?? members.length

  const metrics = [
    {
      label: 'Registered realms',
      value: networkLoading && membersLoading
        ? '—'
        : formatNumber(realmCount),
      note: 'Realms in the PulseLoop network',
      icon: Globe2,
    },
    {
      label: 'Network calls',
      value: membersLoading
        ? '—'
        : formatNumber(totals.calls),
      note: 'Reported calls over the last 30 days',
      icon: Activity,
    },
    {
      label: 'Reported callers',
      value: membersLoading
        ? '—'
        : formatNumber(totals.callers),
      note: 'Sum of realm-level unique callers',
      icon: Users,
    },
    {
      label: 'Community vouches',
      value: membersLoading
        ? '—'
        : formatNumber(totals.vouches),
      note: 'Vouches across registered realms',
      icon: ShieldCheck,
    },
  ]

  const retention = network?.retention

  return (
    <>
      <DashboardNavbar />

      <main className="min-h-screen bg-[#F0E3CE] px-5 pb-20 pt-10 text-[#252B25] transition-colors duration-300 dark:bg-[#111827] dark:text-white sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">

          {/* Page heading */}

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            id="overview"
            className="scroll-mt-36"
          >
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                  <span className="h-2 w-2 rounded-full bg-[#315BFF]" />
                  Member workspace
                </div>

                <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                  Your world,{' '}
                  <span className="text-[#315BFF]">
                    in the loop.
                  </span>
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-7 text-[#77766C] dark:text-[#B8BECA] sm:text-base">
                  Understand your network, explore registered realms
                  and follow activity across the PulseLoop community.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => loadDashboard()}
                  disabled={membersLoading || networkLoading}
                  className="inline-flex items-center gap-2 rounded-full border border-[#252B25]/15 px-5 py-3.5 text-sm font-bold transition hover:border-[#315BFF] hover:text-[#315BFF] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15"
                >
                  <RefreshCw
                    size={16}
                    className={
                      membersLoading || networkLoading
                        ? 'animate-spin'
                        : ''
                    }
                  />
                  Refresh
                </button>

                <Link
                  to="/join"
                  className="inline-flex w-fit items-center gap-2 rounded-full bg-[#315BFF] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#315BFF]/15 transition hover:-translate-y-0.5 hover:bg-[#2448D8]"
                >
                  Register a realm
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            </div>
          </motion.div>

          {/* API status */}

          <section className="mt-10">
            <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#315BFF]/15 bg-[#315BFF]/5 p-5 dark:bg-[#315BFF]/10 sm:flex-row sm:items-center sm:p-6">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-[#315BFF]/10 p-3 text-[#315BFF]">
                  <ShieldCheck size={23} />
                </div>

                <div>
                  <h2 className="text-sm font-extrabold">
                    PulseLoop network overview
                  </h2>

                  <p className="mt-1 max-w-xl text-xs leading-6 text-[#77766C] dark:text-[#B8BECA]">
                    {membersError || networkError
                      ? 'Some network information could not be retrieved. You can retry the connection.'
                      : membersLoading || networkLoading
                        ? 'Connecting to the PulseLoop network and retrieving live information.'
                        : 'Network information has been retrieved from the PulseLoop API.'}
                  </p>

                  {!membersLoading && !membersError && updatedAt && (
                    <p className="mt-2 text-[11px] text-[#999487] dark:text-[#8995A8]">
                      Last directory update: {formatDate(updatedAt)}
                    </p>
                  )}
                </div>
              </div>

              <span
                className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${
                  membersError && networkError
                    ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                    : membersLoading || networkLoading
                      ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    membersError && networkError
                      ? 'bg-red-500'
                      : membersLoading || networkLoading
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                  }`}
                />

                {membersError && networkError
                  ? 'Connection issue'
                  : membersLoading || networkLoading
                    ? 'Syncing'
                    : 'Connected'}
              </span>
            </div>
          </section>

          {/* Error state */}

          {(membersError || networkError) && (
            <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-red-500/20 bg-red-500/5 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={20}
                  className="mt-0.5 shrink-0 text-red-500"
                />

                <div>
                  <p className="text-sm font-bold">
                    Some dashboard data is unavailable
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#77766C] dark:text-[#B8BECA]">
                    {membersError || networkError}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => loadDashboard()}
                className="inline-flex w-fit items-center gap-2 text-sm font-bold text-[#315BFF]"
              >
                Try again <RefreshCw size={15} />
              </button>
            </div>
          )}

          {/* Overview metrics */}

          <section className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((item, index) => (
              <MetricCard
                key={item.label}
                label={item.label}
                value={item.value}
                note={item.note}
                icon={item.icon}
                delay={index * 0.08}
              />
            ))}
          </section>

          {/* Realm directory */}

          <section id="realm" className="mt-16 scroll-mt-36">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                  Your presence
                </p>

                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                  Registered realms
                </h2>

                <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
                  Realms currently registered across PulseLoop.
                </p>
              </div>

              <Link
                to="/members"
                className="inline-flex w-fit items-center gap-2 text-sm font-bold text-[#315BFF]"
              >
                View directory <ArrowUpRight size={16} />
              </Link>
            </div>

            {membersLoading ? (
              <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#252B25]/10 bg-white/25 p-12 text-sm text-[#77766C] dark:border-white/10 dark:text-[#B8BECA]">
                <RefreshCw size={18} className="animate-spin text-[#315BFF]" />
                Loading registered realms...
              </div>
            ) : membersError ? (
              <div className="rounded-2xl border border-dashed border-red-500/30 bg-white/20 px-6 py-12 text-center dark:bg-white/[0.02]">
                <AlertCircle
                  size={27}
                  className="mx-auto text-red-500"
                />

                <p className="mt-4 font-bold">
                  Realms could not be loaded
                </p>

                <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
                  Check your connection and try again.
                </p>
              </div>
            ) : members.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {members.slice(0, 6).map((member, index) => (
                  <motion.div
                    key={member.path}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.06 }}
                    className="rounded-2xl border border-[#252B25]/10 bg-white/35 p-5 transition hover:border-[#315BFF]/30 dark:border-white/10 dark:bg-white/[0.035]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#315BFF]/10 text-[#315BFF] dark:text-[#8EA7FF]">
                          <Globe2 size={21} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-bold">
                            {member.title}
                          </h3>

                          <p className="mt-1 text-xs text-[#77766C] dark:text-[#B8BECA]">
                            {member.kind}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold ${
                          member.pulse?.alive
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            : 'bg-[#77766C]/10 text-[#77766C] dark:text-[#B8BECA]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            member.pulse?.alive
                              ? 'bg-emerald-500'
                              : 'bg-[#999487]'
                          }`}
                        />
                        {member.pulse?.alive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#252B25]/10 pt-5 dark:border-white/10">
                      <div>
                        <p className="text-[10px] text-[#77766C] dark:text-[#B8BECA]">
                          Calls
                        </p>

                        <p className="mt-1 text-sm font-extrabold">
                          {formatNumber(member.activity?.calls30d ?? 0)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-[#77766C] dark:text-[#B8BECA]">
                          Callers
                        </p>

                        <p className="mt-1 text-sm font-extrabold">
                          {formatNumber(member.activity?.callers30d ?? 0)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-[#77766C] dark:text-[#B8BECA]">
                          Vouches
                        </p>

                        <p className="mt-1 text-sm font-extrabold">
                          {formatNumber(member.pulse?.vouches ?? 0)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3">
                      <Link
                        to={`/member?path=${encodeURIComponent(member.path)}`}
                        className="inline-flex items-center gap-2 text-xs font-bold text-[#315BFF] transition hover:gap-3"
                      >
                        View realm <ArrowRight size={14} />
                      </Link>

                      <a
                        href={member.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${member.title}`}
                        className="text-[#77766C] transition hover:text-[#315BFF] dark:text-[#B8BECA]"
                      >
                        <ExternalLink size={16} />
                      </a>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#252B25]/20 bg-white/20 px-6 py-14 text-center dark:border-white/15 dark:bg-white/[0.02]">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#315BFF]/10 text-[#315BFF]">
                  <Globe2 size={25} />
                </div>

                <h3 className="text-lg font-extrabold">
                  No registered realms yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77766C] dark:text-[#B8BECA]">
                  When realms join PulseLoop, they will appear here.
                </p>

                <Link
                  to="/join"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#315BFF] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2448D8]"
                >
                  Register a realm <ArrowUpRight size={16} />
                </Link>
              </div>
            )}

            {!membersLoading && members.length > 6 && (
              <div className="mt-6 text-center">
                <Link
                  to="/members"
                  className="inline-flex items-center gap-2 rounded-full border border-[#252B25]/15 px-6 py-3 text-sm font-bold transition hover:border-[#315BFF] hover:text-[#315BFF] dark:border-white/15"
                >
                  Explore all {formatNumber(members.length)} realms
                  <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </section>

          {/* Activity overview */}

          <section id="activity" className="mt-16 scroll-mt-36">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                Performance
              </p>

              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Activity overview
              </h2>

              <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
                Combined realm-level activity reported over the last 30 days.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#252B25]/10 bg-white/35 p-6 dark:border-white/10 dark:bg-white/[0.035] sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#315BFF]/10 p-3 text-[#315BFF]">
                    <Activity size={22} />
                  </div>

                  <div>
                    <p className="text-xs text-[#77766C] dark:text-[#B8BECA]">
                      Total network calls
                    </p>

                    <p className="mt-1 text-2xl font-extrabold">
                      {membersLoading ? '—' : formatNumber(totals.calls)}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-xs leading-5 text-[#77766C] dark:text-[#B8BECA]">
                  Total calls reported by realms with available activity data.
                </p>
              </div>

              <div className="rounded-2xl border border-[#252B25]/10 bg-white/35 p-6 dark:border-white/10 dark:bg-white/[0.035] sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#315BFF]/10 p-3 text-[#315BFF]">
                    <TrendingUp size={22} />
                  </div>

                  <div>
                    <p className="text-xs text-[#77766C] dark:text-[#B8BECA]">
                      Realms reporting activity
                    </p>

                    <p className="mt-1 text-2xl font-extrabold">
                      {membersLoading
                        ? '—'
                        : `${formatNumber(totals.realmsWithActivity)} / ${formatNumber(members.length)}`}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-xs leading-5 text-[#77766C] dark:text-[#B8BECA]">
                  Registered realms that currently have activity information.
                </p>
              </div>
            </div>

            {!membersLoading && members.length > 0 && (
              <div className="mt-5 rounded-2xl border border-[#252B25]/10 bg-white/35 p-6 dark:border-white/10 dark:bg-white/[0.035]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold">
                      Realm activity breakdown
                    </h3>

                    <p className="mt-1 text-xs text-[#77766C] dark:text-[#B8BECA]">
                      Calls reported by individual realms.
                    </p>
                  </div>

                  <Activity
                    size={20}
                    className="text-[#315BFF]"
                  />
                </div>

                <div className="mt-6 space-y-5">
                  {[...members]
                    .sort(
                      (a, b) =>
                        (b.activity?.calls30d ?? 0) -
                        (a.activity?.calls30d ?? 0)
                    )
                    .slice(0, 5)
                    .map((member) => {
                      const percentage =
                        totals.calls > 0
                          ? ((member.activity?.calls30d ?? 0) /
                              totals.calls) *
                            100
                          : 0

                      return (
                        <div key={member.path}>
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="truncate text-xs font-semibold">
                              {member.title}
                            </span>

                            <span className="shrink-0 text-xs font-bold">
                              {formatNumber(member.activity?.calls30d ?? 0)}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-[#252B25]/10 dark:bg-white/10">
                            <div
                              className="h-full rounded-full bg-[#315BFF] transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                </div>
              </div>
            )}
          </section>

          {/* Network retention */}

          <section className="mt-16 scroll-mt-36">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                Network insights
              </p>

              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Network retention
              </h2>

              <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
                Available network-wide retention information.
              </p>
            </div>

            {networkLoading ? (
              <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#252B25]/10 bg-white/25 p-10 text-sm text-[#77766C] dark:border-white/10 dark:text-[#B8BECA]">
                <RefreshCw size={18} className="animate-spin text-[#315BFF]" />
                Loading network insights...
              </div>
            ) : retention ? (
              <div className="rounded-2xl border border-[#252B25]/10 bg-white/35 p-6 dark:border-white/10 dark:bg-white/[0.035] sm:p-8">
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row">
                  <div>
                    <p className="text-xs text-[#77766C] dark:text-[#B8BECA]">
                      Network
                    </p>

                    <p className="mt-2 font-bold">
                      {retention.network}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#77766C] dark:text-[#B8BECA]">
                      Counted since
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm font-bold">
                      <Clock size={15} className="text-[#315BFF]" />
                      {formatDate(retention.countedSince)}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {[
                    { label: 'Users', data: retention.users },
                    { label: 'Transactions', data: retention.transactions },
                    { label: 'Monthly active', data: retention.monthlyActive },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[#252B25]/10 bg-white/30 p-5 dark:border-white/10 dark:bg-white/[0.025]"
                    >
                      <p className="text-sm text-[#77766C] dark:text-[#B8BECA]">
                        {item.label}
                      </p>

                      <p className="mt-4 text-2xl font-extrabold">
                        {formatNumber(item.data.count)}
                      </p>

                      <div className="mt-5 space-y-3">
                        <div className="flex justify-between text-xs">
                          <span className="text-[#77766C] dark:text-[#B8BECA]">
                            3-month figure
                          </span>

                          <span className="font-bold">
                            {formatNumber(item.data.month3)}
                          </span>
                        </div>

                        <div className="flex justify-between text-xs">
                          <span className="text-[#77766C] dark:text-[#B8BECA]">
                            6-month figure
                          </span>

                          <span className="font-bold">
                            {formatNumber(item.data.month6)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#252B25]/20 bg-white/20 px-6 py-12 text-center dark:border-white/15 dark:bg-white/[0.02]">
                <TrendingUp
                  size={27}
                  className="mx-auto text-[#315BFF]"
                />

                <h3 className="mt-4 font-bold">
                  Retention data is not ready
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77766C] dark:text-[#B8BECA]">
                  Network retention information will appear here when the
                  network data has been fully synchronized.
                </p>
              </div>
            )}
          </section>

          {/* Network */}

          <section id="network" className="mt-16 scroll-mt-36">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                Community
              </p>

              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Your network
              </h2>
            </div>

            <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#252B25]/10 bg-white/35 p-6 dark:border-white/10 dark:bg-white/[0.035] sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-[#315BFF]/10 p-3 text-[#315BFF]">
                  <Users size={22} />
                </div>

                <div>
                  <h3 className="text-sm font-bold">
                    Discover the community
                  </h3>

                  <p className="mt-2 max-w-lg text-sm leading-6 text-[#77766C] dark:text-[#B8BECA]">
                    Explore registered realms, check their activity and
                    discover members across the PulseLoop directory.
                  </p>
                </div>
              </div>

              <Link
                to="/members"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#315BFF]"
              >
                Explore members <ArrowUpRight size={17} />
              </Link>
            </div>
          </section>

          {/* Settings */}

          <section id="settings" className="mt-16 scroll-mt-36">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                Personal
              </p>

              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Account settings
              </h2>
            </div>

            <div className="rounded-2xl border border-[#252B25]/10 bg-white/35 p-6 dark:border-white/10 dark:bg-white/[0.035]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold">
                    Account information
                  </h3>

                  <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
                    Personal account information and preferences will
                    appear here when authentication and account-profile
                    endpoints are available.
                  </p>
                </div>

                <Settings size={21} className="shrink-0 text-[#315BFF]" />
              </div>
            </div>
          </section>

          {/* Footer */}

          <footer className="mt-20 flex flex-col justify-between gap-3 border-t border-[#252B25]/10 py-7 text-xs text-[#77766C] dark:border-white/10 dark:text-[#8995A8] sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} PulseLoop. All rights reserved.
            </p>

            <Link
              to="/"
              className="inline-flex items-center gap-2 font-semibold transition hover:text-[#315BFF]"
            >
              Back to homepage <ChevronRight size={14} />
            </Link>
          </footer>
        </div>
      </main>
    </>
  )
}

export default DashboardPage
