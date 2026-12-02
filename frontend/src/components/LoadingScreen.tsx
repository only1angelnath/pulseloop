
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

import logoLight from '../images/dark.png'
import logoDark from '../images/light.png'

function LoadingScreen() {
  const [isLoading, setIsLoading] = useState(true)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const root = document.documentElement

    const updateTheme = () => {
      setIsDark(root.classList.contains('dark'))
    }

    updateTheme()

    const observer = new MutationObserver(updateTheme)

    observer.observe(root, {
      attributes: true,
      attributeFilter: ['class'],
    })

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoading(false)
    }, 1100)

    return () => window.clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-[#F0E3CE] dark:bg-[#111827]"
          role="status"
          aria-label="Loading PulseLoop"
        >
          <div className="flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="mb-8"
            >
              <img
                src={isDark ? logoDark : logoLight}
                alt="PulseLoop"
                className="h-10 w-auto object-contain"
              />
            </motion.div>

            <div className="relative h-1 w-32 overflow-hidden rounded-full bg-[#DCCFB9] dark:bg-white/10">
              <motion.div
                className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-[#315BFF]"
                animate={{ x: ['-100%', '200%'] }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="mt-5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#77766C] dark:text-[#8995A8]"
            >
              Connecting your loop
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default LoadingScreen
