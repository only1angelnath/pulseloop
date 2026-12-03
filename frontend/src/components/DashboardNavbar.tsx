
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Activity,
  ArrowUpRight,
  Globe2,
  LayoutDashboard,
  Moon,
  Settings,
  Sun,
  Users,
} from 'lucide-react'

import logoLight from '../images/dark.png'
import logoDark from '../images/light.png'

const dashboardLinks = [
  { label: 'Overview', id: 'overview', icon: LayoutDashboard },
  { label: 'My Realm', id: 'realm', icon: Globe2 },
  { label: 'Activity', id: 'activity', icon: Activity },
  { label: 'Network', id: 'network', icon: Users },
  { label: 'Settings', id: 'settings', icon: Settings },
]

type Theme = 'light' | 'dark'

function DashboardNavbar() {
  const [activeTab, setActiveTab] = useState('overview')

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light'

    return localStorage.getItem('pulseloop-theme') === 'dark'
      ? 'dark'
      : 'light'
  })

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    localStorage.setItem('pulseloop-theme', theme)
  }, [theme])

  // Automatically highlight the section currently being viewed
  useEffect(() => {
    const sectionIds = dashboardLinks.map((item) => item.id)

    const updateActiveSection = () => {
      const scrollPosition = window.scrollY + 190

      let currentSection = 'overview'

      sectionIds.forEach((id) => {
        const section = document.getElementById(id)

        if (section && section.offsetTop <= scrollPosition) {
          currentSection = id
        }
      })

      setActiveTab(currentSection)
    }

    window.addEventListener('scroll', updateActiveSection, {
      passive: true,
    })

    updateActiveSection()

    return () => {
      window.removeEventListener('scroll', updateActiveSection)
    }
  }, [])

  // Smooth navigation
  const goToSection = (id: string) => {
    setActiveTab(id)

    if (id === 'overview') {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
      return
    }

    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  const toggleTheme = () => {
    setTheme((current) => current === 'light' ? 'dark' : 'light')
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#DCCFB9]/70 bg-[#F0E3CE]/95 backdrop-blur-2xl dark:border-white/10 dark:bg-[#111827]/95">

      {/* Main dashboard bar */}
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link to="/dashboard" className="shrink-0">
          <motion.img
            key={theme}
            src={theme === 'dark' ? logoDark : logoLight}
            alt="PulseLoop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-auto max-h-[52px] w-[165px] object-contain object-left sm:w-[185px]"
          />
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs font-semibold text-[#77766C] dark:text-[#B8BECA] sm:block">
            Member workspace
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCCFB9] bg-white/40 text-[#252B25] transition hover:border-[#315BFF]/40 hover:text-[#315BFF] dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          >
            <motion.span
              key={theme}
              initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </motion.span>
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#315BFF] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#2448D8] sm:px-5 sm:text-sm"
          >
            <span className="hidden sm:inline">Back to website</span>
            <span className="sm:hidden">Website</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>

      {/* Dashboard navigation */}
      <div className="border-t border-[#DCCFB9]/60 dark:border-white/[0.07]">
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 py-2.5 sm:px-8 lg:px-10">
          {dashboardLinks.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goToSection(item.id)}
                aria-current={active ? 'location' : undefined}
                className={`relative inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-3 text-xs font-bold transition-all duration-300 sm:text-sm ${
                  active
                    ? 'bg-[#315BFF] text-white shadow-md shadow-[#315BFF]/20'
                    : 'text-[#77766C] hover:bg-white/50 hover:text-[#315BFF] dark:text-[#B8BECA] dark:hover:bg-white/5 dark:hover:text-[#A9BCFF]'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export default DashboardNavbar
