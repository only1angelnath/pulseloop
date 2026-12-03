
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Globe2,
  Users,
  ShieldCheck,
  Settings,
  ChevronRight,
} from 'lucide-react'

import DashboardNavbar from '../components/DashboardNavbar'

function DashboardPage() {
  return (
    <>
      <DashboardNavbar />

      <main className="min-h-screen bg-[#F0E3CE] px-5 pb-20 pt-10 text-[#252B25] dark:bg-[#111827] dark:text-white sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">

          {/* Page heading */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            id="overview"
            className="scroll-mt-36"
          >
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                  <span className="h-2 w-2 rounded-full bg-[#315BFF]" />
                  Member workspace
                </div>

                <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                  Your world, <span className="text-[#315BFF]">in the loop.</span>
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-7 text-[#77766C] dark:text-[#B8BECA] sm:text-base">
                  Manage your realm, understand your activity and discover
                  connections across the PulseLoop network.
                </p>
              </div>

              <Link
                to="/join"
                className="inline-flex w-fit items-center gap-2 rounded-full bg-[#315BFF] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#315BFF]/15 transition hover:-translate-y-0.5 hover:bg-[#2448D8]"
              >
                Register a realm
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </motion.div>

          {/* Account status */}
          <section className="mt-10">
            <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#315BFF]/15 bg-[#315BFF]/5 p-5 sm:flex-row sm:items-center sm:p-6 dark:bg-[#315BFF]/10">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-[#315BFF]/10 p-3 text-[#315BFF]">
                  <ShieldCheck size={23} />
                </div>

                <div>
                  <h2 className="text-sm font-extrabold">
                    Complete your membership setup
                  </h2>
                  <p className="mt-1 max-w-xl text-xs leading-6 text-[#77766C] dark:text-[#B8BECA]">
                    Your account and membership information will appear here
                    after registration and account connection.
                  </p>
                </div>
              </div>

              <Link
                to="/join"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#315BFF]"
              >
                Get started <ArrowRight size={16} />
              </Link>
            </div>
          </section>

          {/* Overview metrics */}
          <section className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Membership status',
                value: '—',
                note: 'Awaiting account data',
                icon: ShieldCheck,
              },
              {
                label: 'Realm activity',
                value: '—',
                note: 'No activity data yet',
                icon: Activity,
              },
              {
                label: 'Network connections',
                value: '—',
                note: 'Awaiting network data',
                icon: Users,
              },
              {
                label: 'Connected realms',
                value: '—',
                note: 'Awaiting realm data',
                icon: Globe2,
              },
            ].map((item, index) => {
              const Icon = item.icon

              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="rounded-2xl border border-[#252B25]/10 bg-white/35 p-5 dark:border-white/10 dark:bg-white/[0.035]"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#77766C] dark:text-[#B8BECA]">
                      {item.label}
                    </p>
                    <Icon size={19} className="text-[#315BFF]" />
                  </div>

                  <p className="text-3xl font-extrabold">{item.value}</p>

                  <p className="mt-2 text-[11px] text-[#999487] dark:text-[#8995A8]">
                    {item.note}
                  </p>
                </motion.div>
              )
            })}
          </section>

          {/* My realm */}
          <section id="realm" className="mt-16 scroll-mt-36">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                Your presence
              </p>

              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                My realm
              </h2>

              <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
                Your registered realm and its information.
              </p>
            </div>

            <div className="rounded-2xl border border-dashed border-[#252B25]/20 bg-white/20 px-6 py-14 text-center dark:border-white/15 dark:bg-white/[0.02]">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#315BFF]/10 text-[#315BFF]">
                <Globe2 size={25} />
              </div>

              <h3 className="text-lg font-extrabold">
                No realm connected yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77766C] dark:text-[#B8BECA]">
                Once your realm has been registered and connected to your
                account, its details will appear here.
              </p>

              <Link
                to="/join"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#315BFF] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2448D8]"
              >
                Register your realm <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>

          {/* Activity */}
          <section id="activity" className="mt-16 scroll-mt-36">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                Performance
              </p>

              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Activity overview
              </h2>
            </div>

            <div className="rounded-2xl border border-[#252B25]/10 bg-white/35 p-6 dark:border-white/10 dark:bg-white/[0.035] sm:p-8">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-[#315BFF]/10 p-3 text-[#315BFF]">
                  <Activity size={22} />
                </div>

                <div>
                  <h3 className="text-sm font-bold">
                    Your activity will appear here
                  </h3>

                  <p className="mt-2 max-w-lg text-sm leading-6 text-[#77766C] dark:text-[#B8BECA]">
                    Calls, interactions and historical activity will be
                    displayed here when your realm activity data is available.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Network */}
          <section id="network" className="mt-16 scroll-mt-36">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                Community
              </p>

              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Your network
              </h2>
            </div>

            <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#252B25]/10 bg-white/35 p-6 dark:border-white/10 dark:bg-white/[0.035] sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-[#315BFF]/10 p-3 text-[#315BFF]">
                  <Users size={22} />
                </div>

                <div>
                  <h3 className="text-sm font-bold">
                    Discover the community
                  </h3>

                  <p className="mt-2 max-w-lg text-sm leading-6 text-[#77766C] dark:text-[#B8BECA]">
                    Explore registered realms and discover members across
                    the PulseLoop directory.
                  </p>
                </div>
              </div>

              <Link
                to="/members"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#315BFF]"
              >
                Explore members <ArrowUpRight size={17} />
              </Link>
            </div>
          </section>

          {/* Settings */}
          <section id="settings" className="mt-16 scroll-mt-36">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#315BFF]">
                Personal
              </p>

              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Account settings
              </h2>
            </div>

            <div className="rounded-2xl border border-[#252B25]/10 bg-white/35 p-6 dark:border-white/10 dark:bg-white/[0.035]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold">
                    Account information
                  </h3>

                  <p className="mt-2 text-sm text-[#77766C] dark:text-[#B8BECA]">
                    Profile and account preferences will be available after
                    authentication is connected.
                  </p>
                </div>

                <Settings size={21} className="shrink-0 text-[#315BFF]" />
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-20 flex flex-col justify-between gap-3 border-t border-[#252B25]/10 py-7 text-xs text-[#77766C] dark:border-white/10 dark:text-[#8995A8] sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} PulseLoop. All rights reserved.
            </p>

            <Link
              to="/"
              className="inline-flex items-center gap-2 font-semibold transition hover:text-[#315BFF]"
            >
              Back to homepage <ChevronRight size={14} />
            </Link>
          </footer>
        </div>
      </main>
    </>
  )
}

export default DashboardPage
