
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Activity,
  Users,
  TrendingUp,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  ExternalLink,
  BarChart3,
  Clock,
} from 'lucide-react'

import { api } from '../services/api'

interface Neighbour {
  path: string
  title: string
}

interface DailyActivity {
  date: string
  calls: number
  callers: number
}

interface ActivityData {
  calls30d: number
  callers30d: number
  lastCallAt: string | null
  daily: DailyActivity[]
}

interface RetentionMetric {
  count: number
  month3: number
  month6: number
}

interface RetentionData {
  network: string
  countedSince: string
  users: RetentionMetric
  transactions: RetentionMetric
  monthlyActive: RetentionMetric
}

interface Member {
  path: string
  title: string
  kind: string
  description: string | null
  url: string
  neighbours: {
    previous: Neighbour | null
    next: Neighbour | null
  }
  activity: ActivityData | null
  retention: RetentionData | null
}

const colors = {
  accent: '#315BFF',
  lightAccent: '#8EA7FF',
}

function formatDate(value: string | null | undefined) {
  if (!value) return 'Unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Unavailable'

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return 'No activity recorded'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Unavailable'

  return date.toLocaleString()
}

function MetricCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string
  value: string | number
  description: string
  icon: typeof Activity
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-[#e4d8c5] dark:border-white/10 bg-white/50 dark:bg-white/[0.04] p-6 transition-colors duration-300"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#77766C] dark:text-[#B8BECA]">
          {label}
        </p>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315BFF]/10 dark:bg-[#8EA7FF]/10">
          <Icon
            size={19}
            className="text-[#315BFF] dark:text-[#8EA7FF]"
          />
        </div>
      </div>

      <h3 className="text-3xl font-bold mt-5 tracking-tight">
        {value}
      </h3>

      <p className="text-xs text-[#77766C] dark:text-[#B8BECA] mt-2">
        {description}
      </p>
    </motion.div>
  )
}

function MemberPage() {
  const [searchParams] = useSearchParams()
  const path = searchParams.get('path')

  const [member, setMember] = useState<Member | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchMember() {
      if (!path) {
        setError('No member path was provided.')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        setMember(null)

        const response = await api.get<Member>(
          `/v1/member?path=${encodeURIComponent(path)}`,
          { signal: controller.signal }
        )

        setMember(response.data)
      } catch {
        if (!controller.signal.aborted) {
          setError('Unable to load member details. Please try again.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchMember()

    return () => controller.abort()
  }, [path])

  const pageClass =
    'min-h-screen bg-[#F0E3CE] dark:bg-[#111827] text-[#252B25] dark:text-white transition-colors duration-300'

  if (loading) {
    return (
      <main className={`${pageClass} flex items-center justify-center`}>
        <div className="flex items-center gap-3 text-sm text-[#77766C] dark:text-[#B8BECA]">
          <LoaderCircle
            className="animate-spin text-[#315BFF] dark:text-[#8EA7FF]"
            size={21}
          />
          Loading member...
        </div>
      </main>
    )
  }

  if (error || !member) {
    return (
      <main className={`${pageClass} flex items-center justify-center px-5`}>
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10">
            <AlertCircle className="text-red-500" size={30} />
          </div>

          <h1 className="text-2xl font-bold">
            Member unavailable
          </h1>

          <p className="mt-3 text-sm text-[#77766C] dark:text-[#B8BECA]">
            {error || 'This member could not be found.'}
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-7 rounded-full bg-[#315BFF] hover:bg-[#2448D8] text-white px-6 py-3 text-sm font-bold transition-colors"
          >
            <ArrowLeft size={16} />
            Back home
          </Link>
        </div>
      </main>
    )
  }

  const activity = member.activity
  const retention = member.retention

  const dailyActivity = activity?.daily ?? []

  const maxCalls = Math.max(
    ...dailyActivity.map((day) => day.calls),
    1
  )

  const retentionMetrics = retention
    ? [
        { label: 'Users', data: retention.users },
        { label: 'Transactions', data: retention.transactions },
        { label: 'Monthly active', data: retention.monthlyActive },
      ]
    : []

  return (
    <main className={pageClass}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 py-10 md:py-14">

        {/* Back navigation */}

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#77766C] dark:text-[#B8BECA] hover:text-[#315BFF] dark:hover:text-[#8EA7FF] transition-colors"
        >
          <ArrowLeft size={17} />
          Back home
        </Link>

        {/* Member header */}

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mt-12"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-7">

            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF] dark:text-[#8EA7FF]">
                <Users size={15} />
                PulseLoop member
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mt-5">
                {member.title}
              </h1>

              <p className="mt-4 text-sm text-[#77766C] dark:text-[#B8BECA] break-all">
                {member.path}
              </p>
            </div>

            <a
              href={member.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 w-fit rounded-full bg-[#315BFF] hover:bg-[#2448D8] text-white px-6 py-3.5 text-sm font-bold shadow-lg shadow-[#315BFF]/15 transition-all hover:-translate-y-0.5"
            >
              Visit realm
              <ExternalLink size={16} />
            </a>
          </div>

          {member.description && (
            <p className="mt-8 max-w-2xl text-[#77766C] dark:text-[#B8BECA] leading-relaxed">
              {member.description}
            </p>
          )}

          <div className="flex items-center gap-3 mt-7 flex-wrap">
            <span className="rounded-full bg-[#315BFF]/10 dark:bg-[#8EA7FF]/10 text-[#315BFF] dark:text-[#8EA7FF] px-4 py-2 text-xs font-bold">
              {member.kind}
            </span>

            <span className="inline-flex items-center gap-2 text-xs text-[#77766C] dark:text-[#B8BECA]">
              <ShieldCheck size={15} />
              Realm information
            </span>
          </div>
        </motion.section>

        {/* Network activity */}

        <section className="mt-16">
          <div className="mb-7">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#315BFF] dark:text-[#8EA7FF]">
              Performance
            </span>

            <h2 className="text-2xl md:text-3xl font-bold mt-2">
              Network activity
            </h2>

            <p className="text-sm text-[#77766C] dark:text-[#B8BECA] mt-2">
              Activity recorded over the last 30 days.
            </p>
          </div>

          {activity ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <MetricCard
                label="Total calls"
                value={activity.calls30d.toLocaleString()}
                description="Calls in the last 30 days"
                icon={Activity}
              />

              <MetricCard
                label="Unique callers"
                value={activity.callers30d.toLocaleString()}
                description="Unique callers in the last 30 days"
                icon={Users}
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-[#e4d8c5] dark:border-white/10 bg-white/40 dark:bg-white/[0.03] p-8 text-center">
              <Activity className="mx-auto text-[#315BFF] dark:text-[#8EA7FF]" size={28} />

              <p className="font-bold mt-4">
                Activity data unavailable
              </p>

              <p className="text-sm text-[#77766C] dark:text-[#B8BECA] mt-2">
                There is currently no activity information for this member.
              </p>
            </div>
          )}
        </section>

        {/* Daily activity */}

        {activity && (
          <section className="mt-8 rounded-2xl border border-[#e4d8c5] dark:border-white/10 bg-white/40 dark:bg-white/[0.03] p-6 md:p-8 transition-colors duration-300">

            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">
                  Daily activity
                </h2>

                <p className="text-sm text-[#77766C] dark:text-[#B8BECA] mt-1">
                  Calls recorded each day.
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#315BFF]/10 dark:bg-[#8EA7FF]/10">
                <BarChart3 className="text-[#315BFF] dark:text-[#8EA7FF]" size={21} />
              </div>
            </div>

            {dailyActivity.length > 0 ? (
              <>
                <div className="h-44 flex items-end gap-1.5 mt-10 overflow-x-auto">
                  {dailyActivity.map((day, index) => (
                    <div
                      key={`${day.date}-${index}`}
                      className="group relative flex-1 min-w-[6px] h-full flex items-end"
                      title={`${day.date}: ${day.calls} calls, ${day.callers} callers`}
                    >
                      <div
                        className="w-full rounded-t-md bg-[#315BFF] dark:bg-[#8EA7FF] opacity-75 hover:opacity-100 transition-opacity"
                        style={{
                          height: `${Math.max(
                            3,
                            (day.calls / maxCalls) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="flex justify-between text-xs text-[#77766C] dark:text-[#B8BECA] mt-4">
                  <span>{formatDate(dailyActivity[0].date)}</span>
                  <span>
                    {formatDate(dailyActivity[dailyActivity.length - 1].date)}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#77766C] dark:text-[#B8BECA] mt-8">
                No daily activity recorded.
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-6 mt-8 pt-6 border-t border-[#e4d8c5] dark:border-white/10">
              <div>
                <p className="text-xs text-[#77766C] dark:text-[#B8BECA]">
                  Last activity
                </p>

                <p className="font-semibold text-sm mt-2 flex items-center gap-2">
                  <Clock size={15} className="text-[#315BFF] dark:text-[#8EA7FF]" />
                  {formatDateTime(activity.lastCallAt)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#77766C] dark:text-[#B8BECA]">
                  Recorded days
                </p>

                <p className="font-semibold text-sm mt-2">
                  {dailyActivity.length} days
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Retention */}

        <section className="mt-16">
          <div className="mb-7">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#315BFF] dark:text-[#8EA7FF]">
              Insights
            </span>

            <h2 className="text-2xl md:text-3xl font-bold mt-2">
              Retention overview
            </h2>

            <p className="text-sm text-[#77766C] dark:text-[#B8BECA] mt-2">
              Estimated network retention metrics.
            </p>
          </div>

          {retention ? (
            <div className="rounded-2xl border border-[#e4d8c5] dark:border-white/10 bg-white/40 dark:bg-white/[0.03] p-6 md:p-8">

              <div className="flex flex-col sm:flex-row justify-between gap-5 mb-8">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#77766C] dark:text-[#B8BECA]">
                    Network
                  </p>

                  <p className="font-bold mt-2">
                    {retention.network}
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-[#77766C] dark:text-[#B8BECA]">
                    Counted since
                  </p>

                  <p className="font-bold mt-2">
                    {formatDate(retention.countedSince)}
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                {retentionMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-[#e4d8c5] dark:border-white/10 bg-white/40 dark:bg-white/[0.03] p-5"
                  >
                    <p className="text-sm text-[#77766C] dark:text-[#B8BECA]">
                      {metric.label}
                    </p>

                    <h3 className="text-2xl font-bold mt-4">
                      {metric.data.count.toLocaleString()}
                    </h3>

                    <div className="mt-5 space-y-3">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#77766C] dark:text-[#B8BECA]">
                          3 months
                        </span>

                        <span className="font-bold">
                          {metric.data.month3.toLocaleString()}
                        </span>
                      </div>

                      <div className="flex justify-between text-xs">
                        <span className="text-[#77766C] dark:text-[#B8BECA]">
                          6 months
                        </span>

                        <span className="font-bold">
                          {metric.data.month6.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[#77766C] dark:text-[#B8BECA] mt-6">
                Retention figures are estimates based on available network data.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#e4d8c5] dark:border-white/10 bg-white/40 dark:bg-white/[0.03] p-8 text-center">
              <TrendingUp className="mx-auto text-[#315BFF] dark:text-[#8EA7FF]" size={28} />

              <p className="font-bold mt-4">
                Retention data unavailable
              </p>

              <p className="text-sm text-[#77766C] dark:text-[#B8BECA] mt-2">
                Retention estimates are not currently available.
              </p>
            </div>
          )}
        </section>

        {/* Previous and next member */}

        <section className="mt-16 pt-8 border-t border-[#e4d8c5] dark:border-white/10">
          <div className="flex flex-col sm:flex-row justify-between gap-4">

            {member.neighbours.previous ? (
              <Link
                to={`/member?path=${encodeURIComponent(member.neighbours.previous.path)}`}
                className="flex items-center gap-4 rounded-2xl border border-[#e4d8c5] dark:border-white/10 bg-white/40 dark:bg-white/[0.03] p-5 hover:border-[#315BFF]/40 dark:hover:border-[#8EA7FF]/40 transition-all"
              >
                <ArrowLeft className="text-[#315BFF] dark:text-[#8EA7FF]" size={20} />

                <div>
                  <p className="text-xs text-[#77766C] dark:text-[#B8BECA]">
                    Previous member
                  </p>

                  <p className="font-bold mt-1">
                    {member.neighbours.previous.title}
                  </p>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {member.neighbours.next ? (
              <Link
                to={`/member?path=${encodeURIComponent(member.neighbours.next.path)}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#e4d8c5] dark:border-white/10 bg-white/40 dark:bg-white/[0.03] p-5 hover:border-[#315BFF]/40 dark:hover:border-[#8EA7FF]/40 transition-all"
              >
                <div>
                  <p className="text-xs text-[#77766C] dark:text-[#B8BECA]">
                    Next member
                  </p>

                  <p className="font-bold mt-1">
                    {member.neighbours.next.title}
                  </p>
                </div>

                <ArrowRight className="text-[#315BFF] dark:text-[#8EA7FF]" size={20} />
              </Link>
            ) : (
              <div />
            )}

          </div>
        </section>

      </div>
    </main>
  )
}

export default MemberPage
