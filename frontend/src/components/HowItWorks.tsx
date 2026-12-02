
import { motion } from 'motion/react'
import How1 from '../images/how1.png'
import How2 from '../images/how2.png'
import How3 from '../images/how3.png'
import {
  Search,
  Network,
  Activity,
  ArrowUpRight,
  ArrowRight,
} from 'lucide-react'

const steps = [
  {
    number: '01',
    title: 'Discover',
    description:
      'Explore the PulseLoop network, find interesting members, and discover people and communities that match your interests.',
    detail: 'Find your place in the network',
    icon: Search,
    image: How1,
    imageAlt: 'Discover members across the PulseLoop network',
  },
  {
    number: '02',
    title: 'Connect',
    description:
      'Build meaningful relationships, connect with other members, and become part of a growing network of people.',
    detail: 'Turn discovery into relationships',
    icon: Network,
    image: How2,
    imageAlt: 'People connected through the PulseLoop network',
  },
  {
    number: '03',
    title: 'Track',
    description:
      'Follow network activity, understand interactions, and see how your connections and community grow over time.',
    detail: 'See how your network evolves',
    icon: Activity,
    image: How3,
    imageAlt: 'PulseLoop network activity and growth analytics',
  },
]

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 overflow-hidden bg-[#F0E3CE] py-24 text-[#252B25] transition-colors duration-300 dark:bg-[#111827] dark:text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">

        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-20 max-w-2xl"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-8 bg-[#315BFF]" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#315BFF]">
              How it works
            </span>
          </div>

          <h2 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            A simpler way to
            <span className="block text-[#315BFF]">
              grow your network.
            </span>
          </h2>

          <p className="mt-6 max-w-lg text-base leading-7 text-[#666773] dark:text-[#B8BECA] sm:text-lg">
            Getting started with PulseLoop is simple. Discover people,
            build meaningful connections, and follow your network as it grows.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="space-y-20 lg:space-y-28">
          {steps.map((step, index) => {
            const Icon = step.icon
            const reversed = index % 2 !== 0

            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65 }}
                className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-20 ${
                  reversed ? 'lg:[&>div:first-child]:order-2' : ''
                }`}
              >
                {/* Image */}
                <div className="relative">
                  <div className="relative aspect-[5/4] overflow-hidden rounded-2xl">
                    <img
                      src={step.image}
                      alt={step.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>

                  <span className="absolute -bottom-4 -right-3 text-7xl font-semibold tracking-tighter text-[#315BFF]/10 dark:text-[#8EA7FF]/10 sm:text-8xl">
                    {step.number}
                  </span>
                </div>

                {/* Text content */}
                <div className={`relative ${reversed ? 'lg:pr-8' : 'lg:pl-8'}`}>
                  <div className="mb-7 flex items-center gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#315BFF]/10 text-[#315BFF] dark:bg-[#8EA7FF]/10 dark:text-[#8EA7FF]">
                      <Icon size={21} strokeWidth={1.8} />
                    </span>

                    <span className="text-sm font-semibold tracking-[0.15em] text-[#315BFF] dark:text-[#8EA7FF]">
                      STEP {step.number}
                    </span>
                  </div>

                  <h3 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                    {step.title}
                  </h3>

                  <p className="mt-6 max-w-lg text-base leading-8 text-[#666773] dark:text-[#B8BECA] sm:text-lg">
                    {step.description}
                  </p>

                  <div className="mt-8 flex items-center gap-3 text-sm font-medium text-[#315BFF] dark:text-[#8EA7FF]">
                    <span>{step.detail}</span>
                    <ArrowUpRight size={17} />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Closing section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-24 border-t border-[#DCCFB9] pt-10 dark:border-white/10"
        >
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Your network starts here.
              </p>

              <p className="mt-2 text-sm text-[#666773] dark:text-[#B8BECA]">
                Discover what is possible with PulseLoop.
              </p>
            </div>

            <a
              href="/join"
              className="group inline-flex w-fit items-center gap-3 rounded-full bg-[#315BFF] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#2448D8]"
            >
              Join the loop

              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </a>
          </div>
        </motion.div>

      </div>
    </section>
  )
}

export default HowItWorks
