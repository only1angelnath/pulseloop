
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Float from '../images/floating.webp'

function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F0E3CE] text-[#171923] transition-colors duration-300 dark:bg-[#111827] dark:text-white">
      <section className="mx-auto grid min-h-[calc(100vh-76px)] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-20">

        {/* Hero content */}
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#315BFF]/20 bg-white/60 px-4 py-2 text-xs font-bold text-[#315BFF] transition-colors dark:border-[#6484FF]/30 dark:bg-white/5 dark:text-[#8EA7FF]"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#315BFF] opacity-30" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#315BFF]" />
            </span>
            A webring for Gno realms
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-2xl text-5xl leading-[1.08] font-extrabold tracking-[-0.055em] text-[#171923] transition-colors sm:text-6xl lg:text-[76px] dark:text-white"
          >
            Your realm is better
            <span className="block text-[#315BFF] dark:text-[#8EA7FF]">
              in the loop.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-7 max-w-lg text-base leading-8 text-[#666773] transition-colors sm:text-lg dark:text-[#B8BECA]"
          >
            Join one shared loop of Gno realms. Every member links to its two neighbours so visitors keep moving, and vouches and check-ins show which realms are alive.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link
              to="/join"
              className="group inline-flex items-center gap-3 rounded-full bg-[#315BFF] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#315BFF]/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#2448D8] hover:shadow-xl"
            >
              Join the loop
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-full border border-[#d8cbb8] bg-white/40 px-7 py-4 text-sm font-bold text-[#171923] transition-all hover:border-[#315BFF]/40 hover:bg-white/70 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-[#6484FF]/50 dark:hover:bg-white/10"
            >
              How it works
              <ArrowUpRight size={16} />
            </a>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-10 text-sm font-medium text-[#747681] transition-colors dark:text-[#9CA3AF]"
          >
            One loop. Connected realms.
          </motion.p>
        </div>

        {/* Hero image */}
        <motion.div
          initial={{ opacity: 0, x: 25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mx-auto flex w-full max-w-[560px] items-center justify-center lg:max-w-[680px] lg:scale-110 lg:translate-x-6"
        >
          <img
            src={Float}
            alt="PulseLoop connected realms illustration"
            className="h-auto w-full object-contain"
          />
        </motion.div>

      </section>
    </main>
  )
}

export default HomePage
