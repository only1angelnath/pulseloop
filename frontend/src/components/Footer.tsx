import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Code2,
  Mail,
  Globe,
  MoveUpRight,
  Activity,
} from 'lucide-react'

const footerLinks = {
  explore: [
    { label: 'Home', href: '/' },
    { label: 'The Loop', href: '/#loop' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'FAQ', href: '/#faq' },
  ],
  platform: [
    { label: 'Explore Members', href: '/members' },
    { label: 'Join the Loop', href: '/join' },
  ],
}

function Footer() {
  const year = new Date().getFullYear()

  const socialLinkClass =
    'flex h-10 w-10 items-center justify-center rounded-full border border-[#DCCFB9] text-[#555B56] transition-all duration-300 hover:border-[#315BFF] hover:bg-[#315BFF] hover:text-white dark:border-white/10 dark:text-[#AEB7C7] dark:hover:border-[#8EA7FF] dark:hover:bg-[#8EA7FF] dark:hover:text-[#111827]'

  const footerLinkClass =
    'group inline-flex items-center gap-1 text-sm text-[#77766C] transition-colors hover:text-[#315BFF] dark:text-[#AEB7C7] dark:hover:text-[#A9BCFF]'

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-[#315BFF]/20 bg-[#F0E3CE] transition-colors duration-300 dark:border-[#8EA7FF]/20 dark:bg-[#111827]">

      {/* Subtle background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[600px] -translate-x-1/2 rounded-full bg-[#315BFF]/[0.07] blur-[110px] dark:bg-[#8EA7FF]/[0.08]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-20 h-80 w-80 rounded-full bg-[#315BFF]/[0.05] blur-[100px] dark:bg-[#8EA7FF]/[0.06]"
      />

      <div className="relative mx-auto max-w-7xl px-5 pt-20 sm:px-8 lg:px-10">

        {/* Main footer */}
        <div className="grid gap-14 pb-16 md:grid-cols-2 lg:grid-cols-[1.5fr_0.7fr_0.7fr_0.9fr] lg:gap-12 lg:pb-20">

          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <Link
              to="/"
              aria-label="PulseLoop home"
              className="mb-6 inline-flex items-center gap-2.5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315BFF] text-white shadow-lg shadow-[#315BFF]/20">
                <Activity size={23} strokeWidth={2.5} />
              </span>

              <span className="text-2xl font-extrabold tracking-tight text-[#252B25] dark:text-white">
                Pulse<span className="text-[#315BFF] dark:text-[#8EA7FF]">Loop</span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-[#77766C] dark:text-[#AEB7C7]">
              Discover your network. Build meaningful connections.
              Stay active and grow together.
            </p>

            <a
              href="mailto:hello@pulseloop.com"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#252B25] transition-colors hover:text-[#315BFF] dark:text-white dark:hover:text-[#A9BCFF]"
            >
              <Mail size={16} />
              Get in touch
              <ArrowUpRight size={14} />
            </a>
          </motion.div>

          {/* Explore */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08 }}
          >
            <h3 className="mb-6 text-[11px] font-bold uppercase tracking-[0.18em] text-[#252B25] dark:text-white">
              Explore
            </h3>

            <ul className="space-y-4">
              {footerLinks.explore.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className={footerLinkClass}>
                    {link.label}
                    <MoveUpRight
                      size={12}
                      className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Platform */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.16 }}
          >
            <h3 className="mb-6 text-[11px] font-bold uppercase tracking-[0.18em] text-[#252B25] dark:text-white">
              Platform
            </h3>

            <ul className="space-y-4">
              {footerLinks.platform.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className={footerLinkClass}>
                    {link.label}
                    <MoveUpRight
                      size={12}
                      className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Connect */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.24 }}
          >
            <h3 className="mb-6 text-[11px] font-bold uppercase tracking-[0.18em] text-[#252B25] dark:text-white">
              Connect
            </h3>

            <p className="mb-5 max-w-[220px] text-sm leading-6 text-[#77766C] dark:text-[#AEB7C7]">
              Follow along as we make networks more meaningful.
            </p>

            <div className="flex items-center gap-3">
              <a
                href="mailto:hello@pulseloop.com"
                aria-label="Email PulseLoop"
                className={socialLinkClass}
              >
                <Mail size={17} />
              </a>

              <a
                href="https://github.com/only1angelnath/pulseloop"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className={socialLinkClass}
              >
                <Code2 size={17} />
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className={socialLinkClass}
              >
                <Globe size={17} />
              </a>
            </div>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-5 border-t border-[#DCCFB9] py-7 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#928B7F] dark:text-[#71809A]">
            © {year} PulseLoop. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <span className="text-xs text-[#928B7F] dark:text-[#71809A]">
              Built for better connections.
            </span>

            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DCCFB9] text-[#555B56] transition-all duration-300 hover:border-[#315BFF] hover:bg-[#315BFF] hover:text-white dark:border-white/10 dark:text-[#AEB7C7] dark:hover:border-[#8EA7FF] dark:hover:bg-[#8EA7FF] dark:hover:text-[#111827]"
              aria-label="Back to top"
            >
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer