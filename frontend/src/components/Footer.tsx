
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Code2,
  
  Globe,
  MoveUpRight,
} from 'lucide-react'

import logoLight from '../images/dark.webp'
import { NETWORK } from '../services/network'
import { RING_IMPORT, realmLink } from '../services/realm'
import logoDark from '../images/light.webp'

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
    { label: 'Dashboard', href: '/dashboard' },
  ],
}

function Footer() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const updateTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'))
    }

    updateTheme()

    const observer = new MutationObserver(updateTheme)

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    return () => observer.disconnect()
  }, [])

  const currentLogo = isDark ? logoDark : logoLight
  const year = new Date().getFullYear()

  const socialLinkClass =
    'flex h-10 w-10 items-center justify-center rounded-full border border-[#DCCFB9] text-[#555B56] transition-all duration-300 hover:border-[#315BFF] hover:bg-[#315BFF] hover:text-white dark:border-white/10 dark:text-[#AEB7C7] dark:hover:border-[#8EA7FF] dark:hover:bg-[#8EA7FF] dark:hover:text-[#111827]'

  const footerLinkClass =
    'group inline-flex items-center gap-1 text-sm text-[#77766C] transition-colors hover:text-[#315BFF] dark:text-[#AEB7C7] dark:hover:text-[#A9BCFF]'

  return (
    <footer className="relative mt-24 overflow-hidden bg-[#F0E3CE] transition-colors duration-300 dark:bg-[#111827]">

      {/* Double flowing wave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden"
      >
        {/* First wave */}
        <svg
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M0 45 C180 105 300 115 480 75 C660 35 780 5 960 45 C1140 85 1280 100 1440 45 L1440 0 L0 0 Z"
            fill="#315BFF"
            fillOpacity="0.18"
          />
        </svg>

        {/* Second wave */}
        <svg
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M0 75 C180 125 340 105 520 65 C700 25 850 35 1020 75 C1190 115 1320 110 1440 65 L1440 0 L0 0 Z"
            className="fill-[#F0E3CE] dark:fill-[#111827]"
          />
        </svg>
      </div>

      {/* Background accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/3 h-72 w-72 rounded-full bg-[#315BFF]/[0.05] blur-[100px] dark:bg-[#8EA7FF]/[0.07]"
      />

      <div className="relative mx-auto max-w-7xl px-5 pt-28 sm:px-8 lg:px-10">

        {/* Main footer */}
        <div className="grid gap-14 pb-16 md:grid-cols-2 lg:grid-cols-[1.5fr_0.7fr_0.7fr_0.9fr] lg:gap-12 lg:pb-20">

          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <Link to="/" aria-label="PulseLoop home">
              <img
                src={currentLogo}
                alt="PulseLoop"
                className="mb-6 h-auto max-h-[52px] w-[175px] object-contain object-left transition-opacity duration-300"
              />
            </Link>

            <p className="max-w-xs text-sm leading-7 text-[#77766C] dark:text-[#AEB7C7]">
              A webring for Gno realms. Join the loop, share visitors, show you're alive.
            </p>

            <a
              href="https://github.com/only1angelnath/pulseloop"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#252B25] transition-colors hover:text-[#315BFF] dark:text-white dark:hover:text-[#A9BCFF]"
            >
              <Code2 size={16} />
              View the source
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
              Open source, and live on the {NETWORK.label}.
            </p>

            <div className="flex items-center gap-3">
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
                href={realmLink(RING_IMPORT)}
                target="_blank"
                rel="noreferrer"
                aria-label="PulseLoop ring on gnoweb"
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
              Built on Gno.land.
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
