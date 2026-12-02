
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Activity, ArrowUpRight, Menu, X } from 'lucide-react'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'The loop', href: '/#loop' },
  { label: 'How it works', href: '/#how-it-works' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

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
    <header className="sticky top-0 z-50 w-full border-b border-[#e4d8c5] bg-[#F0E3CE]/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">

        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenu}
          aria-label="PulseLoop home"
          className="group flex items-center gap-2.5"
        >
          <motion.span
            whileHover={{ rotate: 12, scale: 1.06 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315BFF] text-white shadow-sm shadow-[#315BFF]/20"
          >
            <Activity size={22} strokeWidth={2.5} />
          </motion.span>

          <span className="text-[21px] font-bold tracking-tight text-[#171923]">
            Pulse<span className="text-[#315BFF]">Loop</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-3 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className={`relative rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                isActive(link.href)
                  ? 'border-[#315BFF]/30 bg-[#F0E3CE] text-[#315BFF]'
                  : 'border-transparent bg-transparent text-[#666773] hover:border-[#315BFF]/40 hover:bg-[#F0E3CE]/40 hover:text-[#315BFF]'
              }`}
            >
              {link.label}

              {isActive(link.href) && (
                <motion.span
                  layoutId="navbar-active"
                  className="absolute -bottom-[1px] left-4 right-4 h-[2px] rounded-full bg-[#315BFF]"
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

        {/* Desktop CTA */}
        <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/join"
            className="hidden items-center gap-2 rounded-full border border-[#315BFF] bg-[#315BFF] px-5 py-3 text-sm font-bold text-white shadow-sm shadow-[#315BFF]/20 transition-all hover:border-[#2448D8] hover:bg-[#2448D8] hover:shadow-lg md:inline-flex"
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
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#dfd2bf] text-[#171923] transition-all hover:border-[#315BFF]/50 hover:bg-white/60 hover:text-[#315BFF] md:hidden"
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
      </nav>

      {/* Mobile navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[#e4d8c5] bg-[#F0E3CE] md:hidden"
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
                        ? 'border-[#315BFF]/30 bg-white/60 text-[#315BFF]'
                        : 'border-transparent text-[#666773] hover:border-[#315BFF]/40 hover:bg-white/60 hover:text-[#315BFF]'
                    }`}
                  >
                    {link.label}

                    {isActive(link.href) && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#315BFF]" />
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
