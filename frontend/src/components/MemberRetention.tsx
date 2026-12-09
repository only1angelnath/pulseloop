import { Clock, TrendingUp } from 'lucide-react'

import RetentionLabels from './RetentionLabels'

interface Metric {
  count: number
  month3: number
  month6: number
}

export interface MemberRetentionData {
  network: string
  countedSince: string
  users: Metric
  transactions: Metric
  monthlyActive: Metric
}

// Targets the backend cannot measure. They are shown as not tracked, never as zero.
const notTracked = [
  'Releases or mainnet deployments',
  'Adoption by other projects',
  'Followers or members',
  'Public updates',
]

function percent(count: number, target: number) {
  if (target <= 0) return 0
  return Math.max(0, Math.min(100, (count / target) * 100))
}

function Progress({
  label,
  count,
  target,
}: {
  label: string
  count: number
  target: number
}) {
  const value = percent(count, target)

  return (
    <div>
      <div className="flex items-center justify-between text-xs text-[#77766C] dark:text-[#B8BECA]">
        <span>{label}</span>
        <span className="font-bold text-[#252B25] dark:text-white">
          {count.toLocaleString()} / {target.toLocaleString()}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={Math.min(count, target)}
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#252B25]/10 dark:bg-white/10"
      >
        <div
          className="h-full rounded-full bg-[#315BFF] dark:bg-[#8EA7FF]"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

function formatSince(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unavailable'
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function MemberRetention({ retention }: { retention: MemberRetentionData | null }) {
  const metrics = retention
    ? [
        { label: 'Unique users', data: retention.users },
        { label: 'Transactions', data: retention.transactions },
        { label: 'Monthly active users', data: retention.monthlyActive },
      ]
    : []

  return (
    <section className="mt-16">
      <div className="mb-7">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#315BFF] dark:text-[#8EA7FF]">
          Builder Retention
        </span>

        <h2 className="mt-2 text-2xl font-bold md:text-3xl">
          Progress towards the targets
        </h2>

        <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
          Direct calls to this realm. The deployer and team wallets are not counted.
        </p>

        {retention && (
          <div className="mt-4">
            <RetentionLabels network={retention.network} />
          </div>
        )}
      </div>

      {retention ? (
        <div className="rounded-2xl border border-[#e4d8c5] bg-white/40 p-6 dark:border-white/10 dark:bg-white/[0.03] md:p-8">
          <p className="flex items-center gap-2 text-xs text-[#77766C] dark:text-[#B8BECA]">
            <Clock size={14} className="text-[#315BFF] dark:text-[#8EA7FF]" />
            Counted since {formatSince(retention.countedSince)} on {retention.network}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {metrics.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#e4d8c5] bg-white/40 p-5 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <p className="text-sm text-[#77766C] dark:text-[#B8BECA]">
                  {item.label}
                </p>

                <p className="mt-3 text-3xl font-bold tracking-tight">
                  {item.data.count.toLocaleString()}
                </p>

                <div className="mt-5 space-y-4">
                  <Progress
                    label="3-month target"
                    count={item.data.count}
                    target={item.data.month3}
                  />
                  <Progress
                    label="6-month target"
                    count={item.data.count}
                    target={item.data.month6}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-[#e4d8c5] pt-5 dark:border-white/10">
            <p className="text-xs font-bold text-[#77766C] dark:text-[#B8BECA]">
              Not tracked here
            </p>

            <p className="mt-2 text-xs leading-relaxed text-[#77766C] dark:text-[#B8BECA]">
              {notTracked.join(', ')}.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#252B25]/20 bg-white/20 px-6 py-12 text-center dark:border-white/15 dark:bg-white/[0.02]">
          <TrendingUp
            size={27}
            className="mx-auto text-[#315BFF] dark:text-[#8EA7FF]"
          />

          <p className="mt-4 font-bold">Retention data is not ready</p>

          <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
            The first scan of this realm has not finished yet. Try again in a moment.
          </p>
        </div>
      )}
    </section>
  )
}

export default MemberRetention
