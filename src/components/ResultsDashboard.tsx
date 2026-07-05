import type { AdvisorPlan } from '../types'
import { formatCurrency } from '../lib/advisorEngine'

interface ResultsDashboardProps {
  plan: AdvisorPlan
  onReset: () => void
}

export default function ResultsDashboard({ plan, onReset }: ResultsDashboardProps) {
  const {
    profile,
    countryName,
    countryFlag,
    currencyCode,
    investorType,
    riskLabel,
    summary,
    allocation,
    picks,
    projectedGrowth,
    actionPlan,
    tips,
    warnings,
  } = plan
  const firstName = profile.name.split(' ')[0]
  const fmt = (amount: number) => formatCurrency(amount, profile.countryCode)

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="rounded-2xl border border-slate-700/60 bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-slate-700/60 px-3 py-1 text-xs font-semibold text-slate-300">
            {countryFlag} {countryName} · {currencyCode}
          </span>
          <span className="rounded-full bg-gold-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-400">
            {investorType}
          </span>
          <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            {riskLabel} Risk
          </span>
        </div>
        <h2 className="font-serif text-3xl text-white sm:text-4xl">
          Your Plan, {firstName}
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">{summary}</p>
      </div>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-white">
          Projected Portfolio Growth ({currencyCode})
        </h3>
        <p className="mb-4 text-sm text-slate-400">
          Based on an estimated {projectedGrowth.annualReturn}% annual return (historical average, not
          guaranteed). All amounts in {currencyCode}.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: '1 Year', value: projectedGrowth.year1 },
            { label: '5 Years', value: projectedGrowth.year5 },
            { label: '10 Years', value: projectedGrowth.year10 },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-700/60 bg-slate-800/50 p-5 text-center"
            >
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-1 font-serif text-2xl text-emerald-400">{fmt(item.value)}</p>
              <p className="mt-1 text-xs text-slate-500">from {fmt(profile.capital)}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-white">Recommended Asset Allocation</h3>
        <div className="mb-4 flex h-4 overflow-hidden rounded-full">
          {allocation.map((asset) => (
            <div
              key={asset.label}
              className="animate-grow-bar h-full"
              style={{
                width: `${asset.percentage}%`,
                backgroundColor: asset.color,
              }}
              title={`${asset.label}: ${asset.percentage}%`}
            />
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {allocation.map((asset) => (
            <div
              key={asset.label}
              className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-4"
            >
              <div className="flex items-center gap-3">
                <div
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: asset.color }}
                />
                <span className="font-medium text-white">{asset.label}</span>
                <span className="ml-auto font-semibold text-gold-400">{asset.percentage}%</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{asset.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-white">
          Suggested Investments for {countryName}
        </h3>
        <div className="space-y-3">
          {picks.map((pick) => (
            <div
              key={pick.name}
              className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    {pick.category}
                  </span>
                  <h4 className="mt-0.5 font-semibold text-white">{pick.name}</h4>
                </div>
                <span className="rounded-lg bg-slate-700/60 px-2.5 py-1 text-xs text-slate-300">
                  Min. {fmt(pick.minAmount)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{pick.rationale}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-white">Your Step-by-Step Action Plan</h3>
        <div className="relative space-y-0">
          {actionPlan.map((step, i) => (
            <div key={step.phase} className="relative flex gap-4 pb-8 last:pb-0">
              {i < actionPlan.length - 1 && (
                <div className="absolute left-[15px] top-8 h-full w-px bg-slate-700" />
              )}
              <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-400/20 text-xs font-bold text-gold-400 ring-2 ring-gold-400/30">
                {i + 1}
              </div>
              <div className="flex-1 rounded-xl border border-slate-700/60 bg-slate-800/40 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gold-400">
                    {step.phase}
                  </span>
                  <span className="text-xs text-slate-500">· {step.timeline}</span>
                </div>
                <h4 className="mt-1 font-semibold text-white">{step.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-white">Pro Tips</h3>
        <ul className="space-y-2">
          {tips.map((tip) => (
            <li
              key={tip}
              className="flex gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-slate-300"
            >
              <span className="shrink-0 text-emerald-400">✓</span>
              {tip}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-white">Important Disclaimers</h3>
        <ul className="space-y-2">
          {warnings.map((w) => (
            <li
              key={w}
              className="flex gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-slate-300"
            >
              <span className="shrink-0 text-amber-400">⚠</span>
              {w}
            </li>
          ))}
        </ul>
      </section>

      <button
        onClick={onReset}
        className="w-full rounded-xl border border-slate-600 bg-slate-800/60 px-6 py-3.5 text-base font-medium text-slate-300 transition hover:border-slate-500 hover:bg-slate-700/60"
      >
        ← Start Over with a New Profile
      </button>
    </div>
  )
}
