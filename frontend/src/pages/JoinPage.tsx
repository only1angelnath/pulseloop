
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  Globe2,
  LockKeyhole,
  Mail,
  MoveUpRight,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'

type FormData = {
  realmName: string
  realmUrl: string
  description: string
  fullName: string
  email: string
}

const initialForm: FormData = {
  realmName: '',
  realmUrl: '',
  description: '',
  fullName: '',
  email: '',
}

const steps = [
  { number: '01', title: 'Your realm', description: 'Introduce your community' },
  { number: '02', title: 'Your details', description: 'How we can reach you' },
]

function JoinPage() {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState<FormData>(initialForm)
  const [errors, setErrors] = useState<Partial<FormData>>({})
  const [isReady, setIsReady] = useState(false)

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }))

    setErrors((previous) => ({
      ...previous,
      [field]: '',
    }))
  }

  const validateStepOne = () => {
    const newErrors: Partial<FormData> = {}

    if (!formData.realmName.trim()) {
      newErrors.realmName = 'Your realm name is required.'
    }

    if (!formData.realmUrl.trim()) {
      newErrors.realmUrl = 'Your realm URL is required.'
    } else {
      try {
        const url = new URL(formData.realmUrl.trim())

        if (!['http:', 'https:'].includes(url.protocol)) {
          newErrors.realmUrl = 'Please enter a valid website URL.'
        }
      } catch {
        newErrors.realmUrl = 'Include https:// in your website address.'
      }
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Tell us a little about your realm.'
    } else if (formData.description.trim().length < 20) {
      newErrors.description = 'Please enter at least 20 characters.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateStepTwo = () => {
    const newErrors: Partial<FormData> = {}

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Please enter your full name.'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Please enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleContinue = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (validateStepOne()) {
      setStep(2)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (validateStepTwo()) {
      setStep(3)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const inputClass =
    'w-full rounded-xl border border-[#DCCFB9] bg-white/60 px-4 py-3.5 text-sm text-[#252B25] outline-none transition duration-200 placeholder:text-[#A49B8B] hover:border-[#BDB19C] focus:border-[#315BFF] focus:bg-white focus:ring-4 focus:ring-[#315BFF]/10 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-[#77849A] dark:hover:border-white/20 dark:focus:border-[#8EA7FF] dark:focus:bg-white/[0.07]'

  const labelClass =
    'mb-2.5 block text-sm font-bold text-[#252B25] dark:text-white'

  const errorClass = 'mt-2 flex items-center gap-1.5 text-xs font-medium text-red-500'

  const progress = step === 1 ? 50 : 100

  const getHostname = () => {
    try {
      return new URL(formData.realmUrl).hostname
    } catch {
      return 'your-realm.gno.land'
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F0E3CE] px-5 pb-24 pt-32 text-[#252B25] dark:bg-[#111827] dark:text-white sm:px-8">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-40 top-32 h-96 w-96 rounded-full bg-[#315BFF]/[0.07] blur-3xl" />
      <div className="pointer-events-none absolute -left-40 top-[55%] h-80 w-80 rounded-full bg-[#315BFF]/[0.05] blur-3xl" />

      <div className="relative mx-auto max-w-6xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="mx-auto mb-14 max-w-3xl text-center"
        >
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#315BFF]/20 bg-[#315BFF]/[0.07] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#315BFF]">
            <Sparkles size={13} />
            Your next connection starts here
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.06em] sm:text-5xl lg:text-7xl">
            Bring your realm
            <br />
            <span className="relative inline-block text-[#315BFF]">
              into the loop.
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="absolute -bottom-2 left-0 h-1 w-full origin-left rounded-full bg-[#315BFF]/30"
              />
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-[#77766C] dark:text-[#B8BECA] sm:text-base">
            Great communities grow through connection. Introduce your Gno
            realm and become part of a network built for discovery.
          </p>
        </motion.div>

        {/* Main layout */}
        <div className="mx-auto grid max-w-5xl items-start gap-7 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">

          {/* Left panel */}
          <motion.aside
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="relative overflow-hidden rounded-[28px] bg-[#315BFF] p-7 text-white sm:p-9"
          >
            {/* Decorative background */}
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full border border-white/10" />

            <div className="relative">
              <div className="mb-12 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
                <Globe2 size={23} />
              </div>

              <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.22em] text-white/65">
                The PulseLoop vision
              </p>

              <h2 className="max-w-sm text-3xl font-extrabold leading-[1.12] tracking-[-0.045em] sm:text-4xl">
                Independent realms.
                <br />
                One connected world.
              </h2>

              <p className="mt-5 text-sm leading-7 text-white/75">
                PulseLoop makes it easier to discover independent Gno realms,
                explore new communities, and create meaningful connections
                across the ecosystem.
              </p>

              {/* Network illustration */}
              <div className="relative my-12 flex h-40 items-center justify-center">
                <svg
                  viewBox="0 0 320 150"
                  className="absolute inset-0 h-full w-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M40 80 L110 35 L190 110 L280 45 M110 35 L280 45 M40 80 L190 110"
                    stroke="white"
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                    strokeDasharray="5 6"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2, ease: 'easeInOut' }}
                  />
                </svg>

                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute left-[8%] top-[42%] flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur"
                >
                  <Globe2 size={19} />
                </motion.div>

                <motion.div
                  animate={{ y: [0, 7, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute left-[34%] top-[8%] flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 backdrop-blur"
                >
                  <Zap size={17} />
                </motion.div>

                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative z-10 flex h-16 w-16 items-center justify-center rounded-[22px] border border-white/30 bg-white text-[#315BFF] shadow-xl shadow-black/10"
                >
                  <Globe2 size={29} />
                </motion.div>

                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute right-[25%] top-[50%] flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 backdrop-blur"
                >
                  <Sparkles size={17} />
                </motion.div>

                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute right-[5%] top-[10%] flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur"
                >
                  <Globe2 size={19} />
                </motion.div>
              </div>

              <div className="space-y-5">
                {[
                  'Make your realm easier to discover',
                  'Connect with independent communities',
                  'Grow alongside the Gno ecosystem',
                ].map((item, index) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.12 }}
                    className="flex items-center gap-3"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15">
                      <Check size={13} />
                    </span>
                    <span className="text-sm font-medium text-white/90">
                      {item}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="relative mt-12 border-t border-white/20 pt-6">
              <div className="flex items-start gap-3">
                <ShieldCheck size={20} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold">Quality over quantity.</p>
                  <p className="mt-1 text-xs leading-5 text-white/65">
                    Realms are reviewed before they become part of the
                    public directory.
                  </p>
                </div>
              </div>
            </div>
          </motion.aside>

          {/* Right form */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2 }}
            className="rounded-[28px] border border-[#DCCFB9] bg-white/50 p-6 shadow-[0_20px_70px_rgba(37,43,37,0.04)] backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.035] dark:shadow-none sm:p-9"
          >
            {/* Progress heading */}
            <div className="mb-9">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#315BFF]">
                    {step === 3 ? 'Almost there' : 'Your application'}
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight">
                    {step === 1
                      ? 'Start with your realm'
                      : step === 2
                        ? 'A little about you'
                        : 'Review everything'}
                  </h2>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#315BFF]/[0.08] text-[#315BFF] dark:bg-[#315BFF]/15">
                  {step === 1 ? (
                    <Globe2 size={21} />
                  ) : step === 2 ? (
                    <Mail size={21} />
                  ) : (
                    <ShieldCheck size={21} />
                  )}
                </div>
              </div>

              <div className="mb-5 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#77766C] dark:text-[#8995A8]">
                  Step {Math.min(step, 2)} of 2
                </span>
                <span className="text-xs font-extrabold text-[#315BFF]">
                  {progress}% complete
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-[#DCCFB9]/70 dark:bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-[#315BFF]"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {steps.map((item, index) => {
                  const active = step >= index + 1
                  const completed = step > index + 1

                  return (
                    <div
                      key={item.number}
                      className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                        active
                          ? 'border-[#315BFF]/25 bg-[#315BFF]/[0.05]'
                          : 'border-[#DCCFB9]/70 dark:border-white/10'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          active
                            ? 'bg-[#315BFF] text-white'
                            : 'bg-[#DCCFB9]/60 text-[#77766C] dark:bg-white/10 dark:text-[#8995A8]'
                        }`}
                      >
                        {completed ? <Check size={15} /> : item.number}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold">{item.title}</p>
                        <p className="mt-0.5 hidden text-[10px] text-[#77766C] dark:text-[#8995A8] sm:block">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {/* STEP ONE */}
              {step === 1 && (
                <motion.form
                  key="realm"
                  onSubmit={handleContinue}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-5"
                >
                  <div className="mb-7">
                    <h3 className="text-lg font-extrabold tracking-tight">
                      Introduce your realm.
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-[#77766C] dark:text-[#8995A8]">
                      Give the community a reason to discover what you're
                      building.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="realmName" className={labelClass}>
                      Realm name <span className="text-[#315BFF]">*</span>
                    </label>
                    <input
                      id="realmName"
                      value={formData.realmName}
                      onChange={(e) => updateField('realmName', e.target.value)}
                      placeholder="e.g. My Gno Community"
                      autoComplete="organization"
                      aria-invalid={Boolean(errors.realmName)}
                      className={inputClass}
                    />
                    {errors.realmName && (
                      <p className={errorClass}>
                        <CircleHelp size={13} />
                        {errors.realmName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="realmUrl" className={labelClass}>
                      Realm website <span className="text-[#315BFF]">*</span>
                    </label>
                    <div className="relative">
                      <Globe2
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999184]"
                      />
                      <input
                        id="realmUrl"
                        type="url"
                        value={formData.realmUrl}
                        onChange={(e) => updateField('realmUrl', e.target.value)}
                        placeholder="https://yourrealm.gno.land"
                        autoComplete="url"
                        aria-invalid={Boolean(errors.realmUrl)}
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                    {errors.realmUrl ? (
                      <p className={errorClass}>
                        <CircleHelp size={13} />
                        {errors.realmUrl}
                      </p>
                    ) : (
                      <p className="mt-2 text-[11px] text-[#999184] dark:text-[#8995A8]">
                        Add the public URL where people can explore your realm.
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <label htmlFor="description" className="text-sm font-bold">
                        About your realm <span className="text-[#315BFF]">*</span>
                      </label>
                      <span className="text-[10px] font-medium text-[#999184]">
                        {formData.description.length}/300
                      </span>
                    </div>

                    <textarea
                      id="description"
                      rows={4}
                      maxLength={300}
                      value={formData.description}
                      onChange={(e) =>
                        updateField('description', e.target.value)
                      }
                      placeholder="What are you building? What can visitors discover in your realm?"
                      aria-invalid={Boolean(errors.description)}
                      className={`${inputClass} resize-none leading-6`}
                    />

                    {errors.description ? (
                      <p className={errorClass}>
                        <CircleHelp size={13} />
                        {errors.description}
                      </p>
                    ) : (
                      <p className="mt-2 text-[11px] text-[#999184] dark:text-[#8995A8]">
                        A clear description helps people understand your
                        community.
                      </p>
                    )}
                  </div>

                  <div className="pt-3">
                    <button
                      type="submit"
                      className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#315BFF] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#315BFF]/15 transition duration-300 hover:-translate-y-0.5 hover:bg-[#2448D8] hover:shadow-xl hover:shadow-[#315BFF]/20"
                    >
                      Continue to your details
                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </button>
                  </div>
                </motion.form>
              )}

              {/* STEP TWO */}
              {step === 2 && (
                <motion.form
                  key="contact"
                  onSubmit={handleReview}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-5"
                >
                  <div className="mb-7">
                    <h3 className="text-lg font-extrabold tracking-tight">
                      Who's behind the realm?
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-[#77766C] dark:text-[#8995A8]">
                      Let us know who to contact about your application.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="fullName" className={labelClass}>
                      Full name <span className="text-[#315BFF]">*</span>
                    </label>
                    <input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="Your full name"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.fullName)}
                      className={inputClass}
                    />
                    {errors.fullName && (
                      <p className={errorClass}>
                        <CircleHelp size={13} />
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Email address <span className="text-[#315BFF]">*</span>
                    </label>
                    <div className="relative">
                      <Mail
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999184]"
                      />
                      <input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                    {errors.email && (
                      <p className={errorClass}>
                        <CircleHelp size={13} />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#315BFF]/15 bg-[#315BFF]/[0.05] p-4 dark:bg-[#315BFF]/10">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#315BFF]/10 text-[#315BFF]">
                        <LockKeyhole size={17} />
                      </div>
                      <div>
                        <p className="text-xs font-bold">
                          Your details stay private
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#77766C] dark:text-[#B8BECA]">
                          Your name and email are contact details for the
                          application. They are not intended for public display
                          in the members directory.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-[#DCCFB9] px-6 py-4 text-sm font-bold transition hover:bg-black/[0.04] dark:border-white/10 dark:hover:bg-white/[0.05]"
                    >
                      <ArrowLeft size={16} />
                      Back
                    </button>

                    <button
                      type="submit"
                      className="group flex flex-1 items-center justify-center gap-3 rounded-xl bg-[#315BFF] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#315BFF]/15 transition duration-300 hover:-translate-y-0.5 hover:bg-[#2448D8]"
                    >
                      Review application
                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </button>
                  </div>
                </motion.form>
              )}

              {/* STEP THREE: REVIEW */}
              {step === 3 && (
                <motion.div
                  key="review"
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  {isReady ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="py-10 text-center"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 180,
                          damping: 12,
                        }}
                        className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#315BFF]/10 text-[#315BFF]"
                      >
                        <CheckCircle2 size={38} />
                      </motion.div>

                      <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#315BFF]">
                        Preview complete
                      </p>

                      <h3 className="text-2xl font-extrabold tracking-tight">
                        Looking good!
                      </h3>

                      <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#77766C] dark:text-[#B8BECA]">
                        Your application details have been prepared. The
                        submission service will be connected when the backend
                        is ready. Nothing has been sent yet.
                      </p>

                      <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-[#DCCFB9] p-4 text-left dark:border-white/10">
                        <p className="text-xs font-bold text-[#77766C] dark:text-[#8995A8]">
                          APPLICATION PREVIEW
                        </p>
                        <p className="mt-2 font-bold">{formData.realmName}</p>
                        <p className="mt-1 break-all text-xs text-[#315BFF]">
                          {formData.realmUrl}
                        </p>
                        <p className="mt-3 text-xs text-[#77766C] dark:text-[#B8BECA]">
                          Contact: {formData.fullName}
                        </p>
                      </div>

                      <Link
                        to="/"
                        className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#315BFF] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#2448D8]"
                      >
                        Return home
                        <MoveUpRight size={16} />
                      </Link>
                    </motion.div>
                  ) : (
                    <>
                      <div>
                        <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#315BFF]">
                          Final check
                        </p>
                        <h3 className="text-xl font-extrabold tracking-tight">
                          Everything look right?
                        </h3>
                        <p className="mt-1.5 text-sm leading-6 text-[#77766C] dark:text-[#8995A8]">
                          Review your information before preparing your
                          application.
                        </p>
                      </div>

                      {/* Realm preview */}
                      <div className="overflow-hidden rounded-2xl border border-[#DCCFB9] bg-white/40 dark:border-white/10 dark:bg-white/[0.025]">
                        <div className="flex items-center justify-between border-b border-[#DCCFB9] p-4 dark:border-white/10">
                          <div className="flex items-center gap-2">
                            <Globe2 size={16} className="text-[#315BFF]" />
                            <span className="text-xs font-bold">
                              Realm information
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="text-xs font-bold text-[#315BFF] hover:underline"
                          >
                            Edit
                          </button>
                        </div>

                        <div className="p-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#315BFF]/10 text-[#315BFF]">
                              <Globe2 size={21} />
                            </div>
                            <div className="min-w-0">
                              <h4 className="truncate font-bold">
                                {formData.realmName}
                              </h4>
                              <p className="truncate text-xs text-[#77766C] dark:text-[#8995A8]">
                                {getHostname()}
                              </p>
                            </div>
                          </div>

                          <p className="mt-4 text-sm leading-6 text-[#77766C] dark:text-[#B8BECA]">
                            {formData.description}
                          </p>

                          <a
                            href={formData.realmUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#315BFF] hover:underline"
                          >
                            Visit realm
                            <ExternalLink size={13} />
                          </a>
                        </div>
                      </div>

                      {/* Contact preview */}
                      <div className="rounded-2xl border border-[#DCCFB9] bg-white/40 p-5 dark:border-white/10 dark:bg-white/[0.025]">
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Mail size={16} className="text-[#315BFF]" />
                            <span className="text-xs font-bold">
                              Contact information
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="text-xs font-bold text-[#315BFF] hover:underline"
                          >
                            Edit
                          </button>
                        </div>

                        <p className="text-sm font-bold">{formData.fullName}</p>
                        <p className="mt-1 text-xs text-[#77766C] dark:text-[#B8BECA]">
                          {formData.email}
                        </p>
                      </div>

                      <div className="flex gap-3 rounded-xl bg-[#315BFF]/[0.06] p-4 dark:bg-[#315BFF]/10">
                        <ShieldCheck
                          size={19}
                          className="shrink-0 text-[#315BFF]"
                        />
                        <p className="text-xs leading-5 text-[#77766C] dark:text-[#B8BECA]">
                          <strong className="text-[#315BFF]">
                            What happens next?
                          </strong>{' '}
                          Your realm will need to be reviewed before it can
                          appear in the public directory. Application
                          submission will be enabled once the backend is
                          connected.
                        </p>
                      </div>

                      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="flex items-center justify-center gap-2 rounded-xl border border-[#DCCFB9] px-6 py-4 text-sm font-bold transition hover:bg-black/[0.04] dark:border-white/10 dark:hover:bg-white/[0.05]"
                        >
                          <ArrowLeft size={16} />
                          Back
                        </button>

                        <button
                          type="button"
                          onClick={() => setIsReady(true)}
                          className="group flex flex-1 items-center justify-center gap-3 rounded-xl bg-[#315BFF] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#315BFF]/15 transition duration-300 hover:-translate-y-0.5 hover:bg-[#2448D8]"
                        >
                          Finish preview
                          <Check size={17} />
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        </div>

        {/* Bottom note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mx-auto mt-12 flex flex-col items-center justify-center gap-3 text-center"
        >
          <div className="flex items-center gap-2 text-xs text-[#77766C] dark:text-[#8995A8]">
            <ShieldCheck size={15} />
            Your application details are not publicly displayed.
          </div>

          <Link
            to="/"
            className="group inline-flex items-center gap-2 text-xs font-bold text-[#315BFF] transition hover:gap-3"
          >
            <ArrowLeft size={14} />
            Back to PulseLoop
          </Link>
        </motion.div>
      </div>
    </main>
  )
}

export default JoinPage
