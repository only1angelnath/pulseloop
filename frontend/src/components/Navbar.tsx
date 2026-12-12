
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import logoLight from '../images/dark.webp'
import logoDark from '../images/light.webp'
import {
  ArrowUpRight,
  LayoutDashboard,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react'

const navLinks = [
  { label: 'Home', href: '/', id: 'home' },
  { label: 'The loop', href: '/#loop', id: 'loop' },
  { label: 'How it works', href: '/#how-it-works', id: 'how-it-works' },
  { label: 'FAQ', href: '/#faq', id: 'faq' },
]

type Theme = 'light' | 'dark'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light'

    return localStorage.getItem('pulseloop-theme') === 'dark'
      ? 'dark'
      : 'light'
  })

  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    localStorage.setItem('pulseloop-theme', theme)
  }, [theme])

  const goToSection = (id: string) => {
    setMenuOpen(false)

    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: id } })
      return
    }

    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setActiveSection('home')
      return
    }

    const section = document.getElementById(id)

    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActiveSection(id)
    }
  }

  useEffect(() => {
    if (location.pathname !== '/') return

    const state = location.state as { scrollTo?: string } | null
    const targetId = state?.scrollTo

    const scrollToTarget = () => {
      const id = location.hash.replace('#', '') || targetId

      if (id && id !== 'home') {
        const section = document.getElementById(id)

        if (section) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' })
          setActiveSection(id)
          return
        }
      }

      if (id === 'home' || !id) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setActiveSection('home')
      }
    }

    const timeout = window.setTimeout(scrollToTarget, 100)

    return () => window.clearTimeout(timeout)
  }, [location.pathname, location.hash, location.key, location.state])

  useEffect(() => {
    if (location.pathname !== '/') return

    const updateActiveSection = () => {
      const sections = ['loop', 'how-it-works', 'faq']
      const scrollPosition = window.scrollY + 160

      if (window.scrollY < 100) {
        setActiveSection('home')
        return
      }

      let currentSection = 'home'

      sections.forEach((id) => {
        const section = document.getElementById(id)

        if (section && section.offsetTop <= scrollPosition) {
          currentSection = id
        }
      })

      setActiveSection(currentSection)
    }

    window.addEventListener('scroll', updateActiveSection, { passive: true })
    updateActiveSection()

    return () => window.removeEventListener('scroll', updateActiveSection)
  }, [location.pathname])

  const toggleTheme = () => {
    setTheme((current) => current === 'light' ? 'dark' : 'light')
  }

  const closeMenu = () => setMenuOpen(false)
  const currentLogo = theme === 'dark' ? logoDark : logoLight
  const isActive = (id: string) => location.pathname === '/' && activeSection === id
  const isDashboard = location.pathname === '/dashboard'

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e4d8c5]/70 bg-[#F0E3CE]/90 backdrop-blur-2xl transition-colors duration-300 dark:border-white/[0.07] dark:bg-[#111827]/90">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">

        {/* Brand */}
        <Link
          to="/"
          onClick={() => {
            closeMenu()
            setActiveSection('home')
          }}
          aria-label="PulseLoop home"
          className="group flex shrink-0 items-center"
        >
          <motion.img
            key={theme}
            src={currentLogo}
            alt="PulseLoop"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            whileHover={{ scale: 1.035 }}
            className="h-auto max-h-[55px] w-[180px] object-contain object-left sm:w-[190px]"
          />
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center rounded-full border border-[#DCCFB9]/70 bg-white/30 p-1.5 md:flex dark:border-white/[0.08] dark:bg-white/[0.035]">
          {navLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => goToSection(link.id)}
              className={`group relative rounded-full px-4 py-2.5 text-[13px] font-semibold transition-all duration-300 ${
                isActive(link.id)
                  ? 'text-[#315BFF] dark:text-[#A9BCFF]'
                  : 'text-[#77766C] hover:text-[#315BFF] dark:text-[#AEB7C7] dark:hover:text-[#A9BCFF]'
              }`}
            >
              {isActive(link.id) && (
                <motion.span
                  layoutId="navbar-active-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#315BFF]/10 dark:bg-[#8EA7FF]/10"
                />
              )}

              <span className="relative z-10">{link.label}</span>

              {!isActive(link.id) && (
                <span className="absolute bottom-1.5 left-4 right-4 h-px origin-left scale-x-0 bg-[#315BFF] transition-transform duration-300 group-hover:scale-x-100 dark:bg-[#8EA7FF]" />
              )}
            </button>
          ))}

          {/* Dashboard link */}
          <Link
            to="/dashboard"
            onClick={closeMenu}
            className={`ml-1 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-semibold transition-all duration-300 ${
              isDashboard
                ? 'bg-[#315BFF]/10 text-[#315BFF] dark:bg-[#8EA7FF]/10 dark:text-[#A9BCFF]'
                : 'text-[#77766C] hover:bg-[#315BFF]/10 hover:text-[#315BFF] dark:text-[#AEB7C7] dark:hover:bg-[#8EA7FF]/10 dark:hover:text-[#A9BCFF]'
            }`}
          >
            <LayoutDashboard size={15} />
            Dashboard
          </Link>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">

          {/* Theme toggle */}
          <motion.button
            type="button"
            whileHover={{ rotate: 12, scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCCFB9] bg-white/40 text-[#252B25] transition-all duration-300 hover:border-[#315BFF]/40 hover:bg-[#315BFF]/10 hover:text-[#315BFF] dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:border-[#8EA7FF]/40 dark:hover:bg-[#8EA7FF]/10 dark:hover:text-[#A9BCFF]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                transition={{ duration: 0.18 }}
              >
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {/* Desktop CTA */}
          <motion.div
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="hidden md:block"
          >
            <div className="flex items-center gap-3">
<Link
              to="/join"
              className="group inline-flex items-center gap-2 rounded-full bg-[#315BFF] px-5 py-3 text-[13px] font-bold text-white shadow-md shadow-[#315BFF]/15 transition-all duration-300 hover:bg-[#2448D8] hover:shadow-lg hover:shadow-[#315BFF]/25"
            >
              Join the loop
              <ArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>


            <Link
  to="/members"
  className="group inline-flex items-center gap-2 rounded-full bg-[#111827] px-5 py-3 text-[13px] font-bold text-white shadow-md shadow-[#315BFF]/15 transition-all duration-300 hover:bg-[#111827] hover:shadow-lg hover:shadow-[#315BFF]/25 dark:bg-white dark:text-[#111827] dark:hover:bg-gray-100"
>
  Explore Members
  <ArrowUpRight
    size={16}
    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
  />
</Link>
            </div>
            
          </motion.div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCCFB9] text-[#252B25] transition-all duration-300 hover:border-[#315BFF]/40 hover:bg-[#315BFF]/10 hover:text-[#315BFF] dark:border-white/10 dark:text-white dark:hover:border-[#8EA7FF]/40 dark:hover:bg-[#8EA7FF]/10 dark:hover:text-[#A9BCFF] md:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? 'close' : 'menu'}
                initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                transition={{ duration: 0.15 }}
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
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
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-[#DCCFB9]/70 bg-[#F0E3CE] dark:border-white/[0.07] dark:bg-[#111827] md:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 sm:px-8">
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.06 }}
                >
                  <button
                    type="button"
                    onClick={() => goToSection(link.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left text-sm font-semibold transition-all duration-300 ${
                      isActive(link.id)
                        ? 'bg-[#315BFF]/10 text-[#315BFF] dark:bg-[#8EA7FF]/10 dark:text-[#A9BCFF]'
                        : 'text-[#77766C] hover:bg-white/50 hover:text-[#315BFF] dark:text-[#B8BECA] dark:hover:bg-white/5 dark:hover:text-[#A9BCFF]'
                    }`}
                  >
                    {link.label}
                  </button>
                </motion.div>
              ))}

              {/* Mobile dashboard link */}
              <Link
                to="/dashboard"
                onClick={closeMenu}
                className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all duration-300 ${
                  isDashboard
                    ? 'bg-[#315BFF]/10 text-[#315BFF] dark:bg-[#8EA7FF]/10 dark:text-[#A9BCFF]'
                    : 'text-[#77766C] hover:bg-white/50 hover:text-[#315BFF] dark:text-[#B8BECA] dark:hover:bg-white/5 dark:hover:text-[#A9BCFF]'
                }`}
              >
                <LayoutDashboard size={17} />
                Dashboard
              </Link>

              <Link
                to="/join"
                onClick={closeMenu}
                className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[#315BFF] px-5 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:bg-[#2448D8]"
              >
                Join the loop
                <ArrowUpRight size={17} />
              </Link>

               <Link
  to="/members"
  className="flex items-center justify-center gap-2 rounded-full bg-[#111827] px-5 py-3 text-[13px]  font-bold text-white shadow-md shadow-[#315BFF]/15 transition-all duration-300 hover:bg-[#111827] hover:shadow-lg hover:shadow-[#315BFF]/25 dark:bg-white dark:text-[#111827] dark:hover:bg-gray-100"
>
  Explore Members
  <ArrowUpRight
    size={16}
    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
  />
</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
