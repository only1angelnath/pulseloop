
import { motion } from 'motion/react'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  GitBranch,
  Users,
} from 'lucide-react'

import RingMap from './RingMap'

const stages = [
  {
    number: '01',
    title: 'Join',
    description:
      'Add a few lines to your realm. When it is approved, it joins the loop by itself.',
    icon: Users,
  },
  {
    number: '02',
    title: 'Link',
    description:
      'Your page shows links to the previous and next member, so visitors can move around the loop.',
    icon: GitBranch,
  },
  {
    number: '03',
    title: 'Prove',
    description:
      'Anyone can vouch for your realm and you can check in, so everyone can see it is alive.',
    icon: Activity,
  },
]

function TheLoop() {
  return (
    <section
      id="loop"
      className="relative scroll-mt-20 overflow-hidden bg-[#F0E3CE] py-24 text-[#252B25] transition-colors duration-300 dark:bg-[#111827] dark:text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Section introduction */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#315BFF] dark:bg-[#8EA7FF]" />
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#315BFF] dark:text-[#8EA7FF]">
                01 / The Loop
              </span>
            </div>

            <h2 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Everything is
              <br />
              <span className="text-[#315BFF] dark:text-[#8EA7FF]">
                connected.
              </span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-5 lg:pb-2"
          >
            <p className="max-w-md text-base leading-8 text-[#666773] dark:text-[#B8BECA]">
              A webring links sites so visitors can move from one to the next. PulseLoop does it for Gno realms, and adds proof that each one is alive.
            </p>
          </motion.div>
        </div>

        {/* Main feature */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7 }}
          className="relative mt-20 overflow-hidden rounded-[2rem] border border-[#315BFF]/15 bg-[#E9DBC5] dark:border-white/10 dark:bg-[#172235]"
        >
          <div className="grid lg:grid-cols-2">

            {/* Network visualization */}
            <div className="relative flex min-h-[390px] items-center justify-center overflow-hidden border-b border-[#315BFF]/10 p-7 dark:border-white/10 sm:min-h-[480px] lg:border-b-0 lg:border-r">
              <div className="absolute inset-0 opacity-[0.18] dark:opacity-[0.12]">
                <div
                  className="h-full w-full"
                  style={{
                    backgroundImage:
                      'radial-gradient(#315BFF 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />
              </div>

              <div className="absolute left-8 top-8 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#77766C] dark:text-[#8995A8]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#315BFF] dark:bg-[#8EA7FF]" />
                The ring
              </div>

              {/* The real ring, drawn from the member list */}
              <div className="relative w-full max-w-[400px]">
                <RingMap />
              </div>
            </div>

            {/* Feature content */}
            <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#315BFF] dark:text-[#8EA7FF]">
                How it connects
              </span>

              <h3 className="mt-6 max-w-md text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl">
                Every member links to its neighbours.
                <span className="text-[#315BFF] dark:text-[#8EA7FF]">
                  {' '}Visitors keep moving.
                </span>
              </h3>

              <p className="mt-6 max-w-md text-sm leading-8 text-[#666773] dark:text-[#B8BECA]">
                Each member page shows a link to the realm before it and the realm after it. Vouches and check-ins from the community show which realms are worth visiting.
              </p>

              <div className="mt-10 border-t border-[#315BFF]/15 pt-6 dark:border-white/10">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#315BFF] text-white">
                    <Activity size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">
                      A loop in motion
                    </p>
                    <p className="mt-1 text-xs text-[#77766C] dark:text-[#8995A8]">
                      Join. Link. Prove.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Three stages */}
        <div className="mt-24">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#315BFF] dark:text-[#8EA7FF]">
                How the loop moves
              </span>

              <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Three steps. One loop.
              </h3>
            </div>

            <p className="max-w-sm text-sm leading-7 text-[#666773] dark:text-[#B8BECA]">
              From adding the code to being counted as alive.
            </p>
          </div>

          <div className="grid gap-0 border-t border-[#315BFF]/20 dark:border-white/10 md:grid-cols-3">
            {stages.map((stage, index) => {
              const Icon = stage.icon

              return (
                <motion.div
                  key={stage.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.12,
                  }}
                  className="group border-b border-[#315BFF]/20 py-8 dark:border-white/10 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#315BFF] dark:text-[#8EA7FF]">
                      {stage.number}
                    </span>

                    <Icon
                      size={21}
                      strokeWidth={1.6}
                      className="text-[#77766C] transition-colors group-hover:text-[#315BFF] dark:text-[#8995A8] dark:group-hover:text-[#8EA7FF]"
                    />
                  </div>

                  <h4 className="mt-8 text-2xl font-semibold tracking-tight">
                    {stage.title}
                  </h4>

                  <p className="mt-3 max-w-sm text-sm leading-7 text-[#666773] dark:text-[#B8BECA]">
                    {stage.description}
                  </p>

                  <div className="mt-7 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#315BFF] opacity-0 transition-all group-hover:opacity-100 dark:text-[#8EA7FF]">
                    <span>Stage {stage.number}</span>
                    <ArrowUpRight size={14} />
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Closing transition */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-24 flex flex-col justify-between gap-6 border-t border-[#315BFF]/20 pt-8 dark:border-white/10 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#315BFF] dark:text-[#8EA7FF]">
              Next
            </p>
            <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
              See how joining works.
            </p>
          </div>

          <a
            href="#how-it-works"
            className="group inline-flex w-fit items-center gap-3 rounded-full bg-[#315BFF] px-6 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-1 hover:bg-[#2448D8]"
          >
            How it works
            <ArrowDownRight
              size={17}
              className="transition-transform group-hover:translate-x-1 group-hover:translate-y-1"
            />
          </a>
        </motion.div>
      </div>
    </section>
  )
}

export default TheLoop
