import { useState } from 'react'
import IntakeForm from './components/IntakeForm'
import ResultsDashboard from './components/ResultsDashboard'
import { generateAdvisorPlan } from './lib/advisorEngine'
import type { AdvisorPlan } from './types'

export default function App() {
  const [plan, setPlan] = useState<AdvisorPlan | null>(null)

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <header className="relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gold-400/5 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-3xl px-4 py-12 text-center sm:px-6 sm:py-16">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/60 px-4 py-1.5 text-xs font-medium text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Personalized Investment Guidance
          </div>
          <h1 className="font-serif text-4xl tracking-tight text-white sm:text-5xl">
            Wealth<span className="text-gold-400">Path</span> Advisor
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-slate-400">
            Tell us about yourself — your age, risk appetite, and available capital — and we'll build a
            tailored investment roadmap to help you start building wealth.
          </p>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        {!plan ? (
          <div className="animate-fade-up">
            <div className="mb-8 rounded-2xl border border-slate-700/60 bg-slate-800/30 p-6 sm:p-8">
              <h2 className="text-xl font-semibold text-white">Your Investment Profile</h2>
              <p className="mt-2 text-sm text-slate-400">
                Fill in your details below. We'll analyze your profile and generate a complete plan with
                asset allocation, investment picks, growth projections, and a step-by-step action plan.
              </p>
              <IntakeForm onSubmit={(profile) => setPlan(generateAdvisorPlan(profile))} />
            </div>

            {/* Features */}
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { icon: '📊', title: 'Smart Allocation', desc: 'Risk-adjusted portfolio split tailored to your profile.' },
                { icon: '🎯', title: 'Action Plan', desc: 'Clear phases from account setup to long-term growth.' },
                { icon: '📈', title: 'Growth Forecast', desc: 'See how your capital could grow over 1, 5, and 10 years.' },
              ].map((f) => (
                <div
                  key={f.title}
                  className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-center"
                >
                  <span className="text-2xl">{f.icon}</span>
                  <h3 className="mt-2 text-sm font-semibold text-white">{f.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <ResultsDashboard plan={plan} onReset={() => setPlan(null)} />
        )}
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-600">
        WealthPath Advisor · Educational tool only · Not licensed financial advice
      </footer>
    </div>
  )
}
