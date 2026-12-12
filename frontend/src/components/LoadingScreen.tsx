
import { useEffect } from "react";
import { motion } from "motion/react";
import { Activity } from "lucide-react";

const signalBars = [
  12, 20, 30, 17, 38, 24, 34, 15, 29, 19, 36, 13, 25,
];

export default function LoadingScreen() {
  useEffect(() => {
    // Initialize saved theme
    const savedTheme = localStorage.getItem("pulseloop-theme");

    if (savedTheme === "dark" || savedTheme === "light") {
      document.documentElement.classList.toggle(
        "dark",
        savedTheme === "dark"
      );

      document.documentElement.style.colorScheme = savedTheme;
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center overflow-hidden bg-[#F0E3CE] text-[#111827] transition-colors duration-500 dark:bg-[#111827] dark:text-[#F0E3CE]"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#315BFF]/5 blur-3xl dark:bg-[#315BFF]/10" />

        <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-[#315BFF]/5 blur-3xl dark:bg-[#315BFF]/10" />

        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.025] dark:opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(#111827 1px, transparent 1px), linear-gradient(90deg, #111827 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative flex w-full max-w-md flex-col items-center px-6 text-center">

        {/* Logo */}
        <motion.div
          initial={{ scale: 0.7, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            ease: "easeOut",
          }}
          className="mb-6 flex h-[76px] w-[76px] items-center justify-center rounded-[24px] bg-[#111827] shadow-xl shadow-[#315BFF]/15 dark:bg-[#F0E3CE] dark:shadow-black/20"
        >
          <Activity
            size={38}
            strokeWidth={2.5}
            className="text-[#315BFF]"
          />
        </motion.div>

        {/* Brand */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F0E3CE]"
        >
          PulseLoop<span className="text-[#315BFF]">.</span>
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#77766C] dark:text-[#8994A7]"
        >
          Join the loop. Share visitors. Show you're alive.
        </motion.p>

        {/* Live signal animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="mt-16 flex h-16 items-center justify-center gap-[5px]"
        >
          {signalBars.map((height, index) => (
            <motion.div
              key={index}
              animate={{
                height: [
                  Math.max(5, height * 0.3),
                  height,
                  Math.max(5, height * 0.4),
                ],
                opacity: [0.45, 1, 0.55],
              }}
              transition={{
                duration: 0.8 + (index % 4) * 0.15,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
                delay: index * 0.06,
              }}
              className="w-[4px] rounded-full bg-[#315BFF]"
              style={{ height }}
            />
          ))}
        </motion.div>

        {/* Loading status */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.5 }}
          className="mt-8 flex flex-col items-center"
        >
          <div className="flex items-center gap-2">
            <motion.span
              animate={{
                opacity: [0.4, 1, 0.4],
                scale: [0.85, 1.15, 0.85],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="h-2 w-2 rounded-full bg-[#315BFF]"
            />

            <p className="text-sm font-bold text-[#111827] dark:text-[#F0E3CE]">
              Finding your connection.
            </p>
          </div>

          <p className="mt-2 text-xs text-[#77766C] dark:text-[#8994A7]">
            Getting your loop ready...
          </p>
        </motion.div>

        {/* Progress bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-9 w-full max-w-[190px]"
        >
          <div className="h-[4px] w-full overflow-hidden rounded-full bg-[#111827]/10 dark:bg-white/10">
            <motion.div
              animate={{ x: ["-100%", "300%"] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="h-full w-[35%] rounded-full bg-[#315BFF]"
            />
          </div>

          <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.2em] text-[#77766C] dark:text-[#8994A7]">
            Connecting to PulseLoop
          </p>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="absolute top-[calc(100%+65px)] whitespace-nowrap text-[10px] font-medium text-[#77766C]/70 dark:text-[#8994A7]/60"
        >
          YOUR SPACE. YOUR CONNECTION. YOUR LOOP.
        </motion.p>

      </div>
    </motion.div>
  );
}
