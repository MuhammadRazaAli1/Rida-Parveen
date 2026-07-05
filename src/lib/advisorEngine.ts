import type {
  ActionStep,
  AdvisorPlan,
  AssetAllocation,
  InvestmentPick,
  RiskLevel,
  UserProfile,
} from '../types'

const RISK_LABELS: Record<RiskLevel, string> = {
  conservative: 'Conservative',
  moderate: 'Moderate',
  aggressive: 'Aggressive',
}

const BASE_ALLOCATIONS: Record<RiskLevel, Omit<AssetAllocation, 'description'>[]> = {
  conservative: [
    { label: 'Bonds & Fixed Income', percentage: 50, color: '#60a5fa' },
    { label: 'Index Funds / ETFs', percentage: 30, color: '#34d399' },
    { label: 'Cash & Savings', percentage: 15, color: '#a78bfa' },
    { label: 'Stocks', percentage: 5, color: '#fbbf24' },
  ],
  moderate: [
    { label: 'Index Funds / ETFs', percentage: 40, color: '#34d399' },
    { label: 'Stocks', percentage: 30, color: '#fbbf24' },
    { label: 'Bonds & Fixed Income', percentage: 20, color: '#60a5fa' },
    { label: 'Cash & Savings', percentage: 10, color: '#a78bfa' },
  ],
  aggressive: [
    { label: 'Stocks', percentage: 55, color: '#fbbf24' },
    { label: 'Index Funds / ETFs', percentage: 25, color: '#34d399' },
    { label: 'Growth / Sector Funds', percentage: 15, color: '#f472b6' },
    { label: 'Cash & Savings', percentage: 5, color: '#a78bfa' },
  ],
}

const ALLOCATION_DESCRIPTIONS: Record<string, string> = {
  'Bonds & Fixed Income': 'Stable returns with lower volatility — government bonds, corporate bonds, bond ETFs.',
  'Index Funds / ETFs': 'Broad market exposure at low cost — S&P 500, total market, or sector ETFs.',
  Stocks: 'Individual company shares for higher growth potential with more risk.',
  'Cash & Savings': 'Emergency buffer in high-yield savings accounts or money market funds.',
  'Growth / Sector Funds': 'Targeted exposure to high-growth sectors like technology, healthcare, or emerging markets.',
}

function adjustForAge(allocations: Omit<AssetAllocation, 'description'>[], age: number) {
  const adjusted = allocations.map((a) => ({ ...a }))
  if (age < 30) {
    const stockIdx = adjusted.findIndex((a) => a.label === 'Stocks')
    const cashIdx = adjusted.findIndex((a) => a.label === 'Cash & Savings')
    if (stockIdx >= 0 && cashIdx >= 0) {
      adjusted[stockIdx].percentage += 5
      adjusted[cashIdx].percentage = Math.max(0, adjusted[cashIdx].percentage - 5)
    }
  } else if (age >= 55) {
    const bondIdx = adjusted.findIndex((a) => a.label.includes('Bond'))
    const stockIdx = adjusted.findIndex((a) => a.label === 'Stocks')
    if (bondIdx >= 0 && stockIdx >= 0) {
      adjusted[bondIdx].percentage += 10
      adjusted[stockIdx].percentage = Math.max(0, adjusted[stockIdx].percentage - 10)
    }
  }
  const total = adjusted.reduce((sum, a) => sum + a.percentage, 0)
  if (total !== 100) {
    adjusted[0].percentage += 100 - total
  }
  return adjusted
}

function getInvestorType(age: number, risk: RiskLevel, capital: number): string {
  if (age < 30 && risk === 'aggressive') return 'Growth Builder'
  if (age < 35 && capital < 5000) return 'Early Starter'
  if (age >= 50 && risk === 'conservative') return 'Capital Preserver'
  if (capital >= 100000) return 'Wealth Optimizer'
  if (risk === 'moderate') return 'Balanced Investor'
  return 'Strategic Investor'
}

function getAnnualReturn(risk: RiskLevel, age: number): number {
  const base: Record<RiskLevel, number> = {
    conservative: 0.05,
    moderate: 0.07,
    aggressive: 0.09,
  }
  let rate = base[risk]
  if (age < 30) rate += 0.005
  if (age >= 60) rate -= 0.01
  return rate
}

function projectGrowth(capital: number, annualReturn: number) {
  return {
    year1: Math.round(capital * Math.pow(1 + annualReturn, 1)),
    year5: Math.round(capital * Math.pow(1 + annualReturn, 5)),
    year10: Math.round(capital * Math.pow(1 + annualReturn, 10)),
    annualReturn: Math.round(annualReturn * 1000) / 10,
  }
}

function getPicks(risk: RiskLevel, capital: number): InvestmentPick[] {
  const picks: InvestmentPick[] = []

  if (capital >= 500) {
    picks.push({
      name: 'Broad Market ETF (e.g. VTI, SPY)',
      category: 'Index Fund',
      rationale: 'Low-cost diversification across thousands of companies. Ideal foundation for any portfolio.',
      minAmount: 100,
    })
  }

  if (risk === 'conservative' || risk === 'moderate') {
    picks.push({
      name: 'Government Bond ETF (e.g. BND, AGG)',
      category: 'Fixed Income',
      rationale: 'Provides steady income and reduces overall portfolio volatility.',
      minAmount: 200,
    })
  }

  if (risk === 'moderate' || risk === 'aggressive') {
    picks.push({
      name: 'Growth Index Fund (e.g. QQQ, VUG)',
      category: 'Growth',
      rationale: 'Exposure to high-growth companies with strong long-term return potential.',
      minAmount: 250,
    })
  }

  if (risk === 'aggressive' && capital >= 2000) {
    picks.push({
      name: 'Emerging Markets ETF (e.g. VWO, IEMG)',
      category: 'International',
      rationale: 'Higher growth potential from developing economies — suitable for long time horizons.',
      minAmount: 500,
    })
  }

  picks.push({
    name: 'High-Yield Savings Account',
    category: 'Cash Reserve',
    rationale: 'Keep 3–6 months of expenses liquid. Earn interest while maintaining instant access.',
    minAmount: 500,
  })

  if (capital >= 10000) {
    picks.push({
      name: 'Dividend Aristocrat Stocks',
      category: 'Income',
      rationale: 'Companies with 25+ years of dividend growth — combines income with appreciation.',
      minAmount: 1000,
    })
  }

  if (capital < 1000) {
    picks.unshift({
      name: 'Micro-Investing App (e.g. Acorns, Robinhood)',
      category: 'Starter Platform',
      rationale: 'Start with as little as $1. Automate weekly contributions to build the habit.',
      minAmount: 1,
    })
  }

  return picks
}

function getActionPlan(profile: UserProfile): ActionStep[] {
  const { age, capital, risk } = profile
  const steps: ActionStep[] = []

  steps.push({
    phase: 'Phase 1',
    title: 'Build Your Safety Net',
    description:
      capital < 5000
        ? 'Before investing, save at least $1,000 in a separate emergency fund. This protects you from selling investments during unexpected expenses.'
        : 'Ensure you have 3–6 months of living expenses in a high-yield savings account before allocating to riskier assets.',
    timeline: 'Weeks 1–4',
  })

  steps.push({
    phase: 'Phase 2',
    title: 'Open Investment Accounts',
    description:
      'Open a brokerage account (Fidelity, Vanguard, or Charles Schwab). If under 50, also consider a Roth IRA for tax-free growth. Complete KYC verification and link your bank.',
    timeline: 'Week 2–3',
  })

  steps.push({
    phase: 'Phase 3',
    title: 'Execute Your Allocation',
    description: `Deploy your $${capital.toLocaleString()} according to your ${RISK_LABELS[risk].toLowerCase()} allocation plan. Use dollar-cost averaging — invest equal amounts weekly or monthly rather than all at once.`,
    timeline: 'Month 1–2',
  })

  steps.push({
    phase: 'Phase 4',
    title: 'Automate & Monitor',
    description:
      'Set up automatic transfers on payday. Review your portfolio quarterly — rebalance if any asset class drifts more than 5% from target. Increase contributions with every raise.',
    timeline: 'Ongoing',
  })

  if (age < 40) {
    steps.push({
      phase: 'Phase 5',
      title: 'Accelerate Wealth Building',
      description:
        'Maximize employer 401(k) match if available. Consider side income streams and reinvest 50% of windfalls. Time is your biggest advantage — compound growth accelerates dramatically after year 10.',
      timeline: 'Years 2–10',
    })
  } else if (age >= 50) {
    steps.push({
      phase: 'Phase 5',
      title: 'Protect & Transition',
      description:
        'Gradually shift toward more conservative allocations as you approach retirement. Review estate planning, consider catch-up IRA contributions ($7,500 extra annually if 50+), and ensure adequate insurance coverage.',
      timeline: 'Years 2–10',
    })
  }

  return steps
}

function getTips(profile: UserProfile): string[] {
  const tips = [
    'Never invest money you need within the next 3 years.',
    'Diversification across asset classes reduces risk without sacrificing returns.',
    'Low-cost index funds consistently outperform most actively managed funds over 15+ years.',
    'Emotional decisions (panic selling, FOMO buying) are the #1 destroyer of returns.',
  ]

  if (profile.age < 30) {
    tips.push('Your long time horizon means you can weather market downturns — stay invested.')
  }
  if (profile.capital < 5000) {
    tips.push('Consistency beats size: investing $100/month for 30 years beats a one-time $5,000 investment.')
  }
  if (profile.risk === 'aggressive') {
    tips.push('Aggressive portfolios can drop 30–40% in bear markets. Only take this risk if you won\'t need the money for 10+ years.')
  }

  return tips
}

function getWarnings(profile: UserProfile): string[] {
  const warnings = [
    'This is educational guidance, not licensed financial advice. Consult a certified financial planner for personalized counsel.',
  ]

  if (profile.risk === 'aggressive' && profile.age > 55) {
    warnings.push('An aggressive strategy at your age carries significant sequence-of-returns risk near retirement.')
  }
  if (profile.capital < 1000) {
    warnings.push('With limited capital, prioritize building an emergency fund before investing in volatile assets.')
  }

  return warnings
}

function getSummary(profile: UserProfile, investorType: string): string {
  const { name, age, risk, capital } = profile
  const firstName = name.split(' ')[0]
  const horizon = age < 40 ? 'long' : age < 55 ? 'medium' : 'shorter'
  const riskWord = RISK_LABELS[risk].toLowerCase()

  return `${firstName}, as a ${investorType} with a ${riskWord} risk profile and $${capital.toLocaleString()} to invest, you have a ${horizon}-term horizon. Below is a tailored roadmap to start building wealth through disciplined, diversified investing.`
}

export function generateAdvisorPlan(profile: UserProfile): AdvisorPlan {
  const rawAlloc = adjustForAge(BASE_ALLOCATIONS[profile.risk], profile.age)
  const allocation: AssetAllocation[] = rawAlloc.map((a) => ({
    ...a,
    description: ALLOCATION_DESCRIPTIONS[a.label] ?? 'Diversified investment vehicle.',
  }))

  const investorType = getInvestorType(profile.age, profile.risk, profile.capital)
  const annualReturn = getAnnualReturn(profile.risk, profile.age)

  return {
    profile,
    riskLabel: RISK_LABELS[profile.risk],
    investorType,
    summary: getSummary(profile, investorType),
    allocation,
    picks: getPicks(profile.risk, profile.capital),
    projectedGrowth: projectGrowth(profile.capital, annualReturn),
    actionPlan: getActionPlan(profile),
    tips: getTips(profile),
    warnings: getWarnings(profile),
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}
