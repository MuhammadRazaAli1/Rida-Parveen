export type RiskLevel = 'conservative' | 'moderate' | 'aggressive'

export interface UserProfile {
  name: string
  age: number
  risk: RiskLevel
  capital: number
  countryCode: string
}

export interface AssetAllocation {
  label: string
  percentage: number
  color: string
  description: string
}

export interface InvestmentPick {
  name: string
  category: string
  rationale: string
  minAmount: number
}

export interface ActionStep {
  phase: string
  title: string
  description: string
  timeline: string
}

export interface AdvisorPlan {
  profile: UserProfile
  countryName: string
  countryFlag: string
  currencyCode: string
  riskLabel: string
  investorType: string
  summary: string
  allocation: AssetAllocation[]
  picks: InvestmentPick[]
  projectedGrowth: {
    year1: number
    year5: number
    year10: number
    annualReturn: number
  }
  actionPlan: ActionStep[]
  tips: string[]
  warnings: string[]
}
