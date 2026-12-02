
import { motion } from 'motion/react'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  GitBranch,
  Radio,
  Users,
  Zap,
} from 'lucide-react'

const stages = [
  {
    number: '01',
    title: 'Connect',
    description:
      'Discover people, projects and communities that bring new opportunities within reach.',
    icon: Users,
  },
  {
    number: '02',
    title: 'Interact',
    description:
      'Build relationships through meaningful interactions and shared network activity.',
    icon: GitBranch,
  },
  {
    number: '03',
    title: 'Evolve',
    description:
      'Watch connections grow and understand how activity shapes the wider network.',
    icon: Activity,
  },
]

const networkNodes = [
  { x: '50%', y: '8%', size: 'h-3 w-3', delay: 0 },
  { x: '83%', y: '25%', size: 'h-2.5 w-2.5', delay: 0.4 },
  { x: '88%', y: '68%', size: 'h-3 w-3', delay: 0.8 },
  { x: '50%', y: '91%', size: 'h-2.5 w-2.5', delay: 1.2 },
  { x: '12%', y: '68%', size: 'h-3 w-3', delay: 1.6 },
  { x: '17%', y: '25%', size: 'h-2.5 w-2.5', delay: 2 },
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
              A network is more than a collection of individuals.
              It is a living system of relationships, interactions
              and activity. PulseLoop brings that bigger picture
              into focus.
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
                Network activity
              </div>

              <div className="absolute bottom-8 left-8 text-[10px] font-medium uppercase tracking-[0.16em] text-[#77766C] dark:text-[#8995A8]">
                PULSELOOP / NETWORK 001
              </div>

              {/* Network graphic */}
              <div className="relative aspect-square w-full max-w-[400px]">

                <svg
                  viewBox="0 0 400 400"
                  className="absolute inset-0 h-full w-full overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="158"
                    stroke="currentColor"
                    strokeOpacity="0.12"
                    strokeDasharray="3 8"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="112"
                    stroke="#315BFF"
                    strokeOpacity="0.22"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="65"
                    stroke="#315BFF"
                    strokeOpacity="0.2"
                    strokeDasharray="4 6"
                  />

                  <g
                    stroke="#315BFF"
                    strokeWidth="1.4"
                    strokeOpacity="0.55"
                  >
                    <path d="M200 42 L332 100 L354 270 L200 358 L46 270 L68 100 Z" />
                    <path d="M200 42 L200 200 L332 100" />
                    <path d="M332 100 L200 200 L354 270" />
                    <path d="M354 270 L200 200 L200 358" />
                    <path d="M200 358 L200 200 L46 270" />
                    <path d="M46 270 L200 200 L68 100" />
                    <path d="M68 100 L200 200 L200 42" />
                  </g>

                  <g stroke="#8EA7FF" strokeWidth="1" strokeOpacity="0.7">
                    <path d="M68 100 L332 100" strokeDasharray="3 6" />
                    <path d="M46 270 L354 270" strokeDasharray="3 6" />
                    <path d="M200 42 L200 358" strokeDasharray="3 6" />
                  </g>
                </svg>

                {/* Rotating orbit */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 45,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="absolute inset-0"
                >
                  {networkNodes.map((node, index) => (
                    <motion.span
                      key={index}
                      animate={{
                        scale: [1, 1.35, 1],
                        opacity: [0.65, 1, 0.65],
                      }}
                      transition={{
                        duration: 2.5,
                        delay: node.delay,
                        repeat: Infinity,
                      }}
                      className={`absolute rounded-full bg-[#315BFF] shadow-[0_0_16px_rgba(49,91,255,0.6)] dark:bg-[#8EA7FF] ${node.size}`}
                      style={{
                        left: node.x,
                        top: node.y,
                        transform: 'translate(-50%, -50%)',
                      }}
                    />
                  ))}
                </motion.div>

                {/* Center */}
                <div className="absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-[#315BFF]/25 bg-[#F0E3CE] shadow-[0_15px_60px_rgba(49,91,255,0.15)] dark:bg-[#111827] sm:h-32 sm:w-32">
                  <Zap
                    size={27}
                    className="text-[#315BFF] dark:text-[#8EA7FF]"
                  />
                  <span className="mt-2 text-xs font-bold tracking-wide">
                    PulseLoop
                  </span>
                </div>

                {/* Outer nodes */}
                <div className="absolute left-[3%] top-[23%] flex h-11 w-11 items-center justify-center rounded-2xl border border-[#315BFF]/20 bg-[#F0E3CE] text-[#315BFF] shadow-lg dark:bg-[#1B2638] dark:text-[#8EA7FF]">
                  <Users size={19} />
                </div>

                <div className="absolute right-[3%] top-[23%] flex h-11 w-11 items-center justify-center rounded-2xl border border-[#315BFF]/20 bg-[#F0E3CE] text-[#315BFF] shadow-lg dark:bg-[#1B2638] dark:text-[#8EA7FF]">
                  <Activity size={19} />
                </div>

                <div className="absolute bottom-[15%] left-[12%] flex h-11 w-11 items-center justify-center rounded-2xl border border-[#315BFF]/20 bg-[#F0E3CE] text-[#315BFF] shadow-lg dark:bg-[#1B2638] dark:text-[#8EA7FF]">
                  <GitBranch size={19} />
                </div>

                <div className="absolute bottom-[15%] right-[12%] flex h-11 w-11 items-center justify-center rounded-2xl border border-[#315BFF]/20 bg-[#F0E3CE] text-[#315BFF] shadow-lg dark:bg-[#1B2638] dark:text-[#8EA7FF]">
                  <Radio size={19} />
                </div>
              </div>
            </div>

            {/* Feature content */}
            <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#315BFF] dark:text-[#8EA7FF]">
                A connected ecosystem
              </span>

              <h3 className="mt-6 max-w-md text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl">
                The value isn't just in the connection.
                <span className="text-[#315BFF] dark:text-[#8EA7FF]">
                  {' '}It's in what happens next.
                </span>
              </h3>

              <p className="mt-6 max-w-md text-sm leading-8 text-[#666773] dark:text-[#B8BECA]">
                Every relationship adds context. Every interaction
                creates movement. Together, they form a network
                that becomes more meaningful as it grows.
              </p>

              <div className="mt-10 border-t border-[#315BFF]/15 pt-6 dark:border-white/10">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#315BFF] text-white">
                    <Activity size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">
                      A network in motion
                    </p>
                    <p className="mt-1 text-xs text-[#77766C] dark:text-[#8995A8]">
                      Connections. Activity. Growth.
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
                Three stages. One network.
              </h3>
            </div>

            <p className="max-w-sm text-sm leading-7 text-[#666773] dark:text-[#B8BECA]">
              A continuous cycle of discovery, interaction and
              meaningful growth.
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
              The bigger picture
            </p>
            <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
              See how everything comes together.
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
