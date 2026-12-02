
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'

import Hero from '../components/Hero'
import TheLoop from '../components/TheLoop'
import HowItWorks from '../components/HowItWorks'
import FAQ from '../components/FAQ'
import Footer from '../components/Footer'

function HomePage() {
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400)
    }

    handleScroll()

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  return (
    <>
      <main>
        <Hero />
        <TheLoop />
        <HowItWorks />
        <FAQ />
      </main>

      <Footer />

      {/* Floating scroll-to-top button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            onClick={scrollToTop}
            initial={{ opacity: 0, y: 20, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.85 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.92 }}
            aria-label="Scroll back to top"
            title="Back to top"
            className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#315BFF] text-white shadow-lg shadow-[#315BFF]/20 transition-colors hover:bg-[#2448D8] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#315BFF]/30 dark:bg-[#8EA7FF] dark:text-[#111827] dark:hover:bg-[#A9BCFF] sm:bottom-8 sm:right-8"
          >
            <ArrowUpRight size={21} strokeWidth={2} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}

export default HomePage
