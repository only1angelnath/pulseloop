
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  Code2,
  Network,
  HeartPulse,
  ArrowUpRight,
  ArrowRight,
} from 'lucide-react'

import joinLight from '../images/step-join-light.webp'
import joinDark from '../images/step-join-dark.webp'
import loopLight from '../images/step-loop-light.webp'
import loopDark from '../images/step-loop-dark.webp'
import pulseLight from '../images/step-pulse-light.webp'
import pulseDark from '../images/step-pulse-dark.webp'

const steps = [
  {
    number: '01',
    title: 'Add the code',
    description:
      'Copy a few lines into your Gno realm. They add your realm to the ring when it is approved on the chain.',
    detail: 'The Join page writes it for you',
    icon: Code2,
    visual: 'code',
  },
  {
    number: '02',
    title: 'Join the loop',
    description:
      'Your realm is listed by itself. Its page now links to the member before it and the member after it, so visitors can move around the loop.',
    detail: 'Check your status on the Join page',
    icon: Network,
    visual: 'ring',
  },
  {
    number: '03',
    title: 'Show you are alive',
    description:
      'Connect Adena on any member page to vouch for a realm, or check in as its owner. Both show on the member page, with no command line needed.',
    detail: 'See them on every member page',
    icon: HeartPulse,
    visual: 'alive',
  },
] as const

const shots = {
  code: {
    light: joinLight,
    dark: joinDark,
    url: 'pulseloop-gno.vercel.app/join',
    alt: 'The Join page showing the generated code for a realm',
  },
  ring: {
    light: loopLight,
    dark: loopDark,
    url: 'pulseloop-gno.vercel.app/members',
    alt: 'The Members page listing the realms in the loop',
  },
  alive: {
    light: pulseLight,
    dark: pulseDark,
    url: 'pulseloop-gno.vercel.app/member',
    alt: 'A member page showing vouches and the latest check-in',
  },
} as const

function StepVisual({ kind }: { kind: (typeof steps)[number]['visual'] }) {
  const shot = shots[kind]

  return (
    <figure className="overflow-hidden rounded-2xl border border-[#DCCFB9] bg-white shadow-[0_24px_70px_rgba(37,43,37,0.10)] dark:border-white/10 dark:bg-[#0B1220] dark:shadow-none">
      <div className="flex items-center gap-2 border-b border-[#DCCFB9] bg-[#EFE4D0] px-4 py-2.5 dark:border-white/10 dark:bg-[#161F31]">
        <span className="h-2.5 w-2.5 rounded-full bg-[#E26D5C]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#E5B84B]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#5DB36B]" />
        <span className="ml-3 truncate rounded-full bg-white/70 px-3 py-1 text-[11px] text-[#5F5E54] dark:bg-white/[0.06] dark:text-[#B8BECA]">
          {shot.url}
        </span>
      </div>
      <div className="dark:hidden">
        <img src={shot.light} alt={shot.alt} loading="lazy" decoding="async" className="h-auto w-full" />
      </div>
      <div className="hidden dark:block">
        <img src={shot.dark} alt="" aria-hidden="true" loading="lazy" decoding="async" className="h-auto w-full" />
      </div>
    </figure>
  )
}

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
            Three steps to get
            <span className="block text-[#315BFF]">
              into the loop.
            </span>
          </h2>

          <p className="mt-6 max-w-lg text-base leading-7 text-[#666773] dark:text-[#B8BECA] sm:text-lg">
            Add a few lines to your realm, let it be approved, and the loop does the rest.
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
                {/* Visual */}
                <div className="relative">
                  <div className="relative">
                    <StepVisual kind={step.visual} />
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
                Your realm is next.
              </p>

              <p className="mt-2 text-sm text-[#666773] dark:text-[#B8BECA]">
                It takes a few lines of code.
              </p>
            </div>

            <Link
              to="/join"
              className="group inline-flex w-fit items-center gap-3 rounded-full bg-[#315BFF] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#2448D8]"
            >
              Join the loop

              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </motion.div>

      </div>
    </section>
  )
}

export default HowItWorks
