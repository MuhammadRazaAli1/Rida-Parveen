import type {
  ActionStep,
  AdvisorPlan,
  AssetAllocation,
  InvestmentPick,
  RiskLevel,
  UserProfile,
} from '../types'
import { formatMoney, getCountryByCode, type CountryConfig } from './countries'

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
  'Bonds & Fixed Income':
    'Stable returns with lower volatility — government bonds, sukuk, corporate bonds, or bond funds.',
  'Index Funds / ETFs':
    'Broad market exposure at low cost — index mutual funds, ETFs, or unit trusts.',
  Stocks: 'Individual company shares for higher growth potential with more risk.',
  'Cash & Savings':
    'Emergency buffer in savings accounts, fixed deposits, or money market funds.',
  'Growth / Sector Funds':
    'Targeted exposure to high-growth sectors like technology, healthcare, or emerging markets.',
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
  if (total !== 100) adjusted[0].percentage += 100 - total
  return adjusted
}

function getInvestorType(
  age: number,
  risk: RiskLevel,
  capital: number,
  country: CountryConfig,
): string {
  const t = country.thresholds
  if (age < 30 && risk === 'aggressive') return 'Growth Builder'
  if (age < 35 && capital < t.earlyStarter) return 'Early Starter'
  if (age >= 50 && risk === 'conservative') return 'Capital Preserver'
  if (capital >= t.wealthOptimizer) return 'Wealth Optimizer'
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

function getCountryPicks(
  risk: RiskLevel,
  capital: number,
  country: CountryConfig,
): InvestmentPick[] {
  const t = country.thresholds
  const picks: InvestmentPick[] = []

  const countryPicks: Record<string, () => void> = {
    PK: () => {
      if (capital < t.lowCapital) {
        picks.push({
          name: 'Micro-Savings App (e.g. Finja, Nayapay)',
          category: 'Starter Platform',
          rationale: `Start with as little as ${formatMoney(t.microInvest, country)}. Automate small weekly contributions to build the investing habit.`,
          minAmount: t.microInvest,
        })
      }
      if (capital >= t.microInvest) {
        picks.push({
          name: 'Shariah / Conventional Mutual Fund',
          category: 'Mutual Fund',
          rationale: 'Diversified fund managed by professionals — Meezan, Al Meezan, or UBL funds are popular choices.',
          minAmount: t.microInvest,
        })
      }
      if (risk === 'conservative' || risk === 'moderate') {
        picks.push({
          name: 'Behbood Savings Certificates / NSS',
          category: 'Fixed Income',
          rationale: 'Government-backed savings with fixed returns. Very low risk, ideal for conservative investors.',
          minAmount: t.mediumCapital,
        })
      }
      if (risk === 'moderate' || risk === 'aggressive') {
        picks.push({
          name: `${country.stockExchange} Blue-Chip Stocks`,
          category: 'Equities',
          rationale: 'Invest in established companies like OGDC, HBL, or Lucky Cement for long-term growth.',
          minAmount: t.lowCapital,
        })
      }
      if (risk === 'aggressive' && capital >= t.highCapital) {
        picks.push({
          name: 'Sector ETFs / Growth Stocks on PSX',
          category: 'Growth',
          rationale: 'Target high-growth sectors like IT, banking, or cement for higher return potential.',
          minAmount: t.mediumCapital,
        })
      }
      picks.push({
        name: country.savingsProduct,
        category: 'Cash Reserve',
        rationale: 'Keep 3–6 months of expenses liquid before investing in riskier assets.',
        minAmount: t.lowCapital,
      })
    },

    IN: () => {
      if (capital < t.lowCapital) {
        picks.push({
          name: 'SIP via Groww / Zerodha (as low as ₹500/month)',
          category: 'Starter Platform',
          rationale: 'Systematic Investment Plan lets you start small and invest regularly in mutual funds.',
          minAmount: 500,
        })
      }
      if (capital >= t.microInvest) {
        picks.push({
          name: 'Index Mutual Fund SIP (Nifty 50 / Sensex)',
          category: 'Index Fund',
          rationale: 'Low-cost exposure to India\'s top companies. Ideal long-term wealth builder.',
          minAmount: t.microInvest,
        })
      }
      if (risk === 'conservative' || risk === 'moderate') {
        picks.push({
          name: 'PPF (Public Provident Fund)',
          category: 'Fixed Income',
          rationale: 'Government-backed, tax-free returns (~7.1%). 15-year lock-in with partial withdrawal options.',
          minAmount: 500,
        })
      }
      if (risk === 'moderate' || risk === 'aggressive') {
        picks.push({
          name: `${country.stockExchange} Large-Cap Stocks`,
          category: 'Equities',
          rationale: 'Invest in established companies like Reliance, TCS, or HDFC Bank for steady growth.',
          minAmount: t.lowCapital,
        })
      }
      if (capital >= t.highCapital) {
        picks.push({
          name: 'ELSS Tax-Saving Mutual Fund',
          category: 'Tax Saving',
          rationale: 'Equity-linked savings scheme with Section 80C tax deduction up to ₹1.5 lakh/year.',
          minAmount: t.mediumCapital,
        })
      }
      picks.push({
        name: country.savingsProduct,
        category: 'Cash Reserve',
        rationale: 'Maintain 3–6 months of expenses in a liquid savings or FD account.',
        minAmount: t.lowCapital,
      })
    },

    US: () => {
      if (capital < t.lowCapital) {
        picks.push({
          name: 'Micro-Investing App (e.g. Acorns, Robinhood)',
          category: 'Starter Platform',
          rationale: 'Start with as little as $1. Automate weekly contributions to build the habit.',
          minAmount: 1,
        })
      }
      if (capital >= t.microInvest) {
        picks.push({
          name: 'Broad Market ETF (e.g. VTI, SPY)',
          category: 'Index Fund',
          rationale: 'Low-cost diversification across thousands of US companies.',
          minAmount: t.microInvest,
        })
      }
      if (risk === 'conservative' || risk === 'moderate') {
        picks.push({
          name: 'Government Bond ETF (e.g. BND, AGG)',
          category: 'Fixed Income',
          rationale: 'Steady income and reduced portfolio volatility.',
          minAmount: t.lowCapital,
        })
      }
      if (risk === 'moderate' || risk === 'aggressive') {
        picks.push({
          name: 'Growth Index Fund (e.g. QQQ, VUG)',
          category: 'Growth',
          rationale: 'Exposure to high-growth US tech and growth companies.',
          minAmount: t.mediumCapital,
        })
      }
      picks.push({
        name: country.savingsProduct,
        category: 'Cash Reserve',
        rationale: 'Keep 3–6 months of expenses in a high-yield savings account.',
        minAmount: t.lowCapital,
      })
    },
  }

  const buildPicks = countryPicks[country.code] ?? countryPicks.US
  buildPicks()

  if (picks.length === 0) {
    picks.push(
      {
        name: `Local Index Fund / ETF via ${country.brokerages.split(',')[0]}`,
        category: 'Index Fund',
        rationale: 'Broad market exposure at low cost — the foundation of any portfolio.',
        minAmount: t.microInvest,
      },
      {
        name: country.savingsProduct,
        category: 'Cash Reserve',
        rationale: 'Keep 3–6 months of expenses liquid before investing in riskier assets.',
        minAmount: t.lowCapital,
      },
    )
    if (risk === 'conservative' || risk === 'moderate') {
      picks.push({
        name: 'Government Bonds / Fixed Deposit',
        category: 'Fixed Income',
        rationale: 'Stable returns with lower volatility — ideal for conservative allocation.',
        minAmount: t.lowCapital,
      })
    }
    if (risk === 'moderate' || risk === 'aggressive') {
      picks.push({
        name: `${country.stockExchange} Equities`,
        category: 'Stocks',
        rationale: `Invest in established companies listed on ${country.stockExchange} for long-term growth.`,
        minAmount: t.mediumCapital,
      })
    }
  }

  return picks
}

function getActionPlan(profile: UserProfile, country: CountryConfig): ActionStep[] {
  const { age, capital, risk } = profile
  const t = country.thresholds
  const fmt = (n: number) => formatMoney(n, country)
  const steps: ActionStep[] = []

  steps.push({
    phase: 'Phase 1',
    title: 'Build Your Safety Net',
    description:
      capital < t.earlyStarter
        ? `Before investing, save at least ${fmt(t.lowCapital)} in a separate emergency fund using a ${country.savingsProduct}. This protects you from selling investments during unexpected expenses.`
        : `Ensure you have 3–6 months of living expenses in a ${country.savingsProduct} before allocating to riskier assets.`,
    timeline: 'Weeks 1–4',
  })

  steps.push({
    phase: 'Phase 2',
    title: 'Open Investment Accounts',
    description: `Open an account with ${country.brokerages}. Complete KYC verification, link your bank, and explore ${country.taxAccount} for tax-efficient investing.`,
    timeline: 'Week 2–3',
  })

  steps.push({
    phase: 'Phase 3',
    title: 'Execute Your Allocation',
    description: `Deploy your ${fmt(capital)} according to your ${RISK_LABELS[risk].toLowerCase()} allocation plan on ${country.stockExchange}. Use rupee-cost / dollar-cost averaging — invest equal amounts weekly or monthly rather than all at once.`,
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
      description: `Maximize ${country.retirementScheme} contributions if available. Consider side income streams and reinvest 50% of windfalls. Time is your biggest advantage — compound growth accelerates dramatically after year 10.`,
      timeline: 'Years 2–10',
    })
  } else if (age >= 50) {
    steps.push({
      phase: 'Phase 5',
      title: 'Protect & Transition',
      description: `Gradually shift toward more conservative allocations as you approach retirement. Review ${country.retirementScheme}, increase catch-up contributions if eligible, and ensure adequate insurance coverage.`,
      timeline: 'Years 2–10',
    })
  }

  return steps
}

function getTips(profile: UserProfile, country: CountryConfig): string[] {
  const t = country.thresholds
  const fmt = (n: number) => formatMoney(n, country)
  const tips = [
    'Never invest money you need within the next 3 years.',
    'Diversification across asset classes reduces risk without sacrificing returns.',
    'Low-cost index funds consistently outperform most actively managed funds over 15+ years.',
    'Emotional decisions (panic selling, FOMO buying) are the #1 destroyer of returns.',
    `Invest through regulated platforms licensed in ${country.name}.`,
  ]

  if (profile.age < 30) {
    tips.push('Your long time horizon means you can weather market downturns — stay invested.')
  }
  if (profile.capital < t.earlyStarter) {
    tips.push(
      `Consistency beats size: investing ${fmt(Math.round(t.microInvest / 4))}/month for 30 years often beats a one-time ${fmt(t.earlyStarter)} investment.`,
    )
  }
  if (profile.risk === 'aggressive') {
    tips.push(
      'Aggressive portfolios can drop 30–40% in bear markets. Only take this risk if you won\'t need the money for 10+ years.',
    )
  }

  return tips
}

function getWarnings(profile: UserProfile, country: CountryConfig): string[] {
  const warnings = [
    `This is educational guidance for ${country.name}, not licensed financial advice. Consult a certified financial planner for personalized counsel.`,
  ]

  if (profile.risk === 'aggressive' && profile.age > 55) {
    warnings.push('An aggressive strategy at your age carries significant sequence-of-returns risk near retirement.')
  }
  if (profile.capital < country.thresholds.lowCapital) {
    warnings.push(
      `With limited capital, prioritize building an emergency fund of at least ${formatMoney(country.thresholds.lowCapital, country)} before investing in volatile assets.`,
    )
  }

  return warnings
}

function getSummary(profile: UserProfile, investorType: string, country: CountryConfig): string {
  const { name, age, risk, capital } = profile
  const firstName = name.split(' ')[0]
  const horizon = age < 40 ? 'long' : age < 55 ? 'medium' : 'shorter'
  const riskWord = RISK_LABELS[risk].toLowerCase()
  const fmt = formatMoney(capital, country)

  return `${firstName}, as a ${investorType} in ${country.name} with a ${riskWord} risk profile and ${fmt} to invest, you have a ${horizon}-term horizon. Below is a tailored roadmap in ${country.currency} to start building wealth through disciplined, diversified investing.`
}

export function generateAdvisorPlan(profile: UserProfile): AdvisorPlan {
  const country = getCountryByCode(profile.countryCode)
  const rawAlloc = adjustForAge(BASE_ALLOCATIONS[profile.risk], profile.age)
  const allocation: AssetAllocation[] = rawAlloc.map((a) => ({
    ...a,
    description: ALLOCATION_DESCRIPTIONS[a.label] ?? 'Diversified investment vehicle.',
  }))

  const investorType = getInvestorType(profile.age, profile.risk, profile.capital, country)
  const annualReturn = getAnnualReturn(profile.risk, profile.age)

  return {
    profile,
    countryName: country.name,
    countryFlag: country.flag,
    currencyCode: country.currency,
    riskLabel: RISK_LABELS[profile.risk],
    investorType,
    summary: getSummary(profile, investorType, country),
    allocation,
    picks: getCountryPicks(profile.risk, profile.capital, country),
    projectedGrowth: projectGrowth(profile.capital, annualReturn),
    actionPlan: getActionPlan(profile, country),
    tips: getTips(profile, country),
    warnings: getWarnings(profile, country),
  }
}

export function formatCurrency(amount: number, countryCode: string): string {
  return formatMoney(amount, getCountryByCode(countryCode))
}
