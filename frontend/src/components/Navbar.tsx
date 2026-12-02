
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import logo from '../images/lolbg.png'
import {
  ArrowUpRight,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'The loop', href: '/#loop' },
  { label: 'How it works', href: '/#how-it-works' },
]

type Theme = 'light' | 'dark'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light'

    return localStorage.getItem('pulseloop-theme') === 'dark'
      ? 'dark'
      : 'light'
  })

  const location = useLocation()

  // Apply theme globally
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('pulseloop-theme', theme)
    document.documentElement.style.colorScheme = theme
  }, [theme])

  const toggleTheme = () => {
    setTheme((current) => current === 'light' ? 'dark' : 'light')
  }

  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === '/' && !location.hash
    }

    return (
      location.pathname === '/' &&
      location.hash === href.replace('/', '')
    )
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e4d8c5] bg-[#F0E3CE]/95 shadow-sm shadow-black/[0.02] backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-[#111827]/95">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">

        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenu}
          aria-label="PulseLoop home"
          className="group flex shrink-0 items-center gap-1"
        >
          <motion.div
            whileHover={{ scale: 1.06, rotate: -4 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl"
          >
            <img
            src={logo}
              alt="PulseLoop logo"
              className="h-full w-full object-contain"
            />
          </motion.div>

          <span className="text-[21px] font-extrabold tracking-tight text-[#171923] dark:text-white">
            Pulse<span className="text-[#315BFF]">Loop</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-2 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className={`relative rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                isActive(link.href)
                  ? 'border-[#315BFF]/30 bg-white/50 text-[#315BFF] dark:border-[#6484FF]/40 dark:bg-white/10 dark:text-[#8EA7FF]'
                  : 'border-transparent bg-transparent text-[#666773] hover:border-[#315BFF]/40 hover:bg-white/40 hover:text-[#315BFF] dark:text-[#B8BECA] dark:hover:border-[#6484FF]/40 dark:hover:bg-white/5 dark:hover:text-[#8EA7FF]'
              }`}
            >
              {link.label}

              {isActive(link.href) && (
                <motion.span
                  layoutId="navbar-active"
                  className="absolute -bottom-[1px] left-4 right-4 h-[2px] rounded-full bg-[#315BFF] dark:bg-[#8EA7FF]"
                  transition={{
                    type: 'spring',
                    stiffness: 350,
                    damping: 30,
                  }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">

          {/* Global theme toggle */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#dfd2bf] bg-white/40 text-[#171923] transition-all hover:border-[#315BFF]/50 hover:bg-white/70 hover:text-[#315BFF] dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-[#6484FF]/50 dark:hover:bg-white/10 dark:hover:text-[#8EA7FF]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                transition={{ duration: 0.15 }}
              >
                {theme === 'light' ? (
                  <Moon size={19} />
                ) : (
                  <Sun size={19} />
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {/* Desktop CTA */}
          <motion.div
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="hidden md:block"
          >
            <Link
              to="/join"
              className="inline-flex items-center gap-2 rounded-full border border-[#315BFF] bg-[#315BFF] px-5 py-3 text-sm font-bold text-white shadow-sm shadow-[#315BFF]/20 transition-all hover:border-[#2448D8] hover:bg-[#2448D8] hover:shadow-lg"
            >
              Join the loop
              <ArrowUpRight size={17} />
            </Link>
          </motion.div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#dfd2bf] text-[#171923] transition-all hover:border-[#315BFF]/50 hover:bg-white/60 hover:text-[#315BFF] dark:border-white/10 dark:text-white dark:hover:border-[#6484FF]/50 dark:hover:bg-white/10 dark:hover:text-[#8EA7FF] md:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? 'close' : 'menu'}
                initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                transition={{ duration: 0.15 }}
              >
                {menuOpen ? <X size={21} /> : <Menu size={21} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>

      {/* Mobile navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[#e4d8c5] bg-[#F0E3CE] dark:border-white/10 dark:bg-[#111827] md:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 sm:px-8">
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link
                    to={link.href}
                    onClick={closeMenu}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                      isActive(link.href)
                        ? 'border-[#315BFF]/30 bg-white/60 text-[#315BFF] dark:border-[#6484FF]/40 dark:bg-white/10 dark:text-[#8EA7FF]'
                        : 'border-transparent text-[#666773] hover:border-[#315BFF]/40 hover:bg-white/60 hover:text-[#315BFF] dark:text-[#B8BECA] dark:hover:border-[#6484FF]/40 dark:hover:bg-white/5 dark:hover:text-[#8EA7FF]'
                    }`}
                  >
                    {link.label}

                    {isActive(link.href) && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#315BFF] dark:bg-[#8EA7FF]" />
                    )}
                  </Link>
                </motion.div>
              ))}

              <Link
                to="/join"
                onClick={closeMenu}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-[#315BFF] bg-[#315BFF] px-5 py-3.5 text-sm font-bold text-white transition-all hover:border-[#2448D8] hover:bg-[#2448D8]"
              >
                Join the loop
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
