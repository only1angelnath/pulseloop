
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { NETWORK } from '../services/network'
import {
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  Sparkles,
} from 'lucide-react'

const faqs = [
  {
    category: 'Getting started',
    question: 'What exactly is PulseLoop?',
    answer:
      'PulseLoop is a webring for Gno realms. Realms join one shared loop, and every member page links to the member before it and the member after it. Anyone can vouch for a member, and a member can check in to show it is still alive.',
  },
  {
    category: 'Membership',
    question: 'Who can join?',
    answer:
      'Any Gno realm. You add a few lines of code to your realm, and it joins the loop by itself once it is approved on the chain. If your realm is already deployed and cannot change, its owner can still list it by calling Add on the ring.',
  },
  {
    category: 'Membership',
    question: 'How do I join PulseLoop?',
    answer:
      `Open the Join page, enter your realm path, and copy the code it gives you into your realm. Deploy the realm and the page shows when it is in the loop. It currently runs on the ${NETWORK.label}.`,
  },
  {
    category: 'Features',
    question: 'What do vouches and check-ins mean?',
    answer:
      'A vouch is a short public note from any wallet saying a realm is worth visiting. A check-in is the owner saying the realm is still running, and a realm that checked in during the last 30 days shows as alive. A vouch is a community signal, not proof of trust, because anyone can create a wallet.',
  },
  {
    category: 'Features',
    question: 'What does the activity tracking count?',
    answer:
      'It counts transactions that call a member realm directly, and the distinct addresses that made them. It does not count page visits, because a visit is not a transaction. The deployer and the PulseLoop team wallets are never counted, and the figures are estimates.',
  },
  {
    category: 'Privacy',
    question: 'Is my information private?',
    answer:
      'Everything PulseLoop shows is already public on the blockchain: realm paths, vouches, check-ins and calls. There are no accounts and nothing to sign up for. The only thing this site stores in your browser is your light or dark theme choice.',
  },
  {
    category: 'Getting started',
    question: 'Do I need technical knowledge?',
    answer:
      `Yes, a little. You need a Gno realm, a wallet with a small amount of ${NETWORK.isTestnet ? 'test coins from the faucet' : 'GNOT'}, and you paste a few lines of Go-like code. The Join page generates the code for you.`,
  },
]

function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section
      id="faq"
      className="relative isolate scroll-mt-24 overflow-hidden bg-[#F0E3CE] px-5 py-24 transition-colors duration-300 dark:bg-[#111827] sm:px-8 lg:px-10 lg:py-32"
    >
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-20 -z-10 h-[420px] w-[420px] rounded-full bg-[#315BFF]/[0.045] blur-[100px] dark:bg-[#8EA7FF]/[0.07]"
      />

      <div className="mx-auto max-w-7xl">

        {/* Top heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-16 flex flex-col justify-between gap-8 md:mb-20 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#315BFF]/15 bg-[#315BFF]/[0.06] px-4 py-2 dark:border-[#8EA7FF]/20 dark:bg-[#8EA7FF]/[0.07]">
              <Sparkles
                size={14}
                className="text-[#315BFF] dark:text-[#8EA7FF]"
              />
              <span className="text-[10px] font-bold uppercase tracking-[0.19em] text-[#315BFF] dark:text-[#A9BCFF]">
                The things worth knowing
              </span>
            </div>

            <h2 className="text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-[#252B25] dark:text-white sm:text-5xl md:text-6xl">
              Questions?
              <span className="block text-[#315BFF] dark:text-[#8EA7FF]">
                We've got answers.
              </span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#77766C] dark:text-[#AEB7C7] md:pb-2 md:text-[15px]">
            A few things worth knowing before you add your realm to the loop.
          </p>
        </motion.div>

        {/* Main content */}
        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-24">

          {/* Left information panel */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between gap-10"
          >
            <div>
              <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#315BFF] dark:text-[#8EA7FF]">
                Need a little more clarity?
              </p>

              <h3 className="max-w-sm text-2xl font-semibold leading-tight tracking-[-0.04em] text-[#252B25] dark:text-white sm:text-3xl">
                Not sure yet? Start with a question.
              </h3>

              <p className="mt-5 max-w-sm text-sm leading-7 text-[#77766C] dark:text-[#AEB7C7]">
                See how the loop works, check your realm path, and join when you are ready.
              </p>
            </div>

            {/* Contact card */}
            <motion.div
              whileHover={{ y: -5 }}
              transition={{ duration: 0.25 }}
              className="relative overflow-hidden rounded-2xl bg-[#315BFF] p-7 text-white shadow-xl shadow-[#315BFF]/10 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="absolute -right-12 -top-16 h-48 w-48 rounded-full border border-white/15"
              />
              <div
                aria-hidden="true"
                className="absolute -right-4 -top-8 h-32 w-32 rounded-full border border-white/15"
              />

              <div className="relative z-10">
                <span className="mb-8 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                  <Sparkles size={20} />
                </span>

                <p className="text-xl font-semibold tracking-tight">
                  Want to see the code?
                </p>

                <p className="mt-2 max-w-xs text-sm leading-6 text-white/75">
                  PulseLoop is open source. Read it, run it, or open an issue.
                </p>

                <a
                  href="https://github.com/only1angelnath/pulseloop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex items-center gap-2 text-sm font-bold transition-all duration-300 hover:gap-3"
                >
                  Open the repository
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </motion.div>
          </motion.div>

          {/* FAQ accordion */}
          <div className="border-t border-[#D8CBB6] dark:border-white/10">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index
              const number = String(index + 1).padStart(2, '0')

              return (
                <motion.div
                  key={faq.question}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.055,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`border-b border-[#D8CBB6] transition-colors duration-300 dark:border-white/10 ${
                    isOpen
                      ? 'bg-white/25 dark:bg-white/[0.025]'
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenIndex(isOpen ? null : index)
                    }
                    aria-expanded={isOpen}
                    className="group flex w-full items-center gap-4 px-3 py-6 text-left sm:gap-6 sm:px-5 sm:py-7"
                  >
                    {/* Question number */}
                    <span
                      className={`w-7 shrink-0 font-mono text-xs transition-colors duration-300 ${
                        isOpen
                          ? 'text-[#315BFF] dark:text-[#8EA7FF]'
                          : 'text-[#A69B88] dark:text-[#657187]'
                      }`}
                    >
                      {number}
                    </span>

                    {/* Question and category */}
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[15px] font-semibold tracking-[-0.025em] transition-colors duration-300 sm:text-lg ${
                          isOpen
                            ? 'text-[#315BFF] dark:text-[#A9BCFF]'
                            : 'text-[#252B25] group-hover:text-[#315BFF] dark:text-white dark:group-hover:text-[#A9BCFF]'
                        }`}
                      >
                        {faq.question}
                      </span>

                      <span className="mt-2 block text-[9px] font-bold uppercase tracking-[0.16em] text-[#A69B88] dark:text-[#71809A]">
                        {faq.category}
                      </span>
                    </span>

                    {/* Animated toggle */}
                    <motion.span
                      animate={{
                        rotate: isOpen ? 45 : 0,
                        backgroundColor: isOpen ? '#315BFF' : 'transparent',
                        color: isOpen ? '#FFFFFF' : 'currentColor',
                      }}
                      transition={{ duration: 0.25 }}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                        isOpen
                          ? 'border-[#315BFF] dark:border-[#8EA7FF]'
                          : 'border-[#D8CBB6] text-[#77766C] group-hover:border-[#315BFF] group-hover:text-[#315BFF] dark:border-white/10 dark:text-[#AEB7C7] dark:group-hover:border-[#8EA7FF] dark:group-hover:text-[#A9BCFF]'
                      }`}
                    >
                      <Plus size={17} />
                    </motion.span>
                  </button>

                  {/* Animated answer */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: {
                            duration: 0.35,
                            ease: [0.22, 1, 0.36, 1],
                          },
                          opacity: { duration: 0.25 },
                        }}
                        className="overflow-hidden"
                      >
                        <motion.div
                          initial={{ y: -8 }}
                          animate={{ y: 0 }}
                          exit={{ y: -5 }}
                          transition={{ duration: 0.25 }}
                          className="pb-7 pl-14 pr-5 sm:pl-[4.5rem] sm:pr-12"
                        >
                          <p className="max-w-2xl text-sm leading-7 text-[#77766C] dark:text-[#AEB7C7]">
                            {faq.answer}
                          </p>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Bottom note */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-16 flex flex-col gap-3 border-t border-[#D8CBB6] pt-6 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs text-[#928B7F] dark:text-[#71809A]">
            Built on Gno.land.
          </p>

          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#315BFF] transition-all hover:gap-3 dark:text-[#A9BCFF]"
          >
            See how PulseLoop works
            <ArrowDownRight size={15} />
          </a>
        </motion.div>
      </div>
    </section>
  )
}

export default FAQ
