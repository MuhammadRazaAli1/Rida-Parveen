import { useState, type FormEvent } from 'react'
import type { RiskLevel, UserProfile } from '../types'
import { COUNTRIES, DEFAULT_COUNTRY_CODE, formatMoney, getCountryByCode } from '../lib/countries'

interface IntakeFormProps {
  onSubmit: (profile: UserProfile) => void
}

const RISK_OPTIONS: { value: RiskLevel; label: string; description: string }[] = [
  {
    value: 'conservative',
    label: 'Conservative',
    description: 'Preserve capital. Prefer stability over high returns.',
  },
  {
    value: 'moderate',
    label: 'Moderate',
    description: 'Balance growth and safety. Comfortable with some volatility.',
  },
  {
    value: 'aggressive',
    label: 'Aggressive',
    description: 'Maximize growth. Comfortable with significant market swings.',
  },
]

export default function IntakeForm({ onSubmit }: IntakeFormProps) {
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [risk, setRisk] = useState<RiskLevel>('moderate')
  const [capital, setCapital] = useState('')
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY_CODE)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const country = getCountryByCode(countryCode)

  function validate(): boolean {
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Please enter your name.'
    const ageNum = Number(age)
    if (!age || isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
      next.age = 'Age must be between 18 and 100.'
    }
    const capitalNum = Number(capital)
    if (!capital || isNaN(capitalNum) || capitalNum < country.minCapital) {
      next.capital = `Minimum investment amount is ${formatMoney(country.minCapital, country)}.`
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      name: name.trim(),
      age: Number(age),
      risk,
      capital: Number(capital),
      countryCode,
    })
  }

  function handleCountryChange(code: string) {
    setCountryCode(code)
    setCapital('')
    setErrors((prev) => {
      const next = { ...prev }
      delete next.capital
      return next
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-300">
          Full Name
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Rida Parveen"
          className="w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
        />
        {errors.name && <p className="mt-1.5 text-sm text-red-400">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="country" className="mb-2 block text-sm font-medium text-slate-300">
          Country
        </label>
        <select
          id="country"
          value={countryCode}
          onChange={(e) => handleCountryChange(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-white outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code} className="bg-slate-800">
              {c.flag} {c.name} ({c.currency})
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-slate-500">
          Plan and amounts will be shown in {country.currency} ({country.name})
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="age" className="mb-2 block text-sm font-medium text-slate-300">
            Age
          </label>
          <input
            id="age"
            type="number"
            min={18}
            max={100}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="e.g. 28"
            className="w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
          />
          {errors.age && <p className="mt-1.5 text-sm text-red-400">{errors.age}</p>}
        </div>

        <div>
          <label htmlFor="capital" className="mb-2 block text-sm font-medium text-slate-300">
            Available Capital ({country.currency})
          </label>
          <input
            id="capital"
            type="number"
            min={country.minCapital}
            step={country.minCapital >= 10000 ? 10000 : country.minCapital >= 1000 ? 1000 : 100}
            value={capital}
            onChange={(e) => setCapital(e.target.value)}
            placeholder={`e.g. ${country.minCapital * 10}`}
            className="w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
          />
          {errors.capital && <p className="mt-1.5 text-sm text-red-400">{errors.capital}</p>}
          <p className="mt-1 text-xs text-slate-500">
            Min: {formatMoney(country.minCapital, country)}
          </p>
        </div>
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-medium text-slate-300">Risk Tolerance</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {RISK_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`cursor-pointer rounded-xl border p-4 transition ${
                risk === opt.value
                  ? 'border-gold-400 bg-gold-400/10 ring-1 ring-gold-400/30'
                  : 'border-slate-700 bg-slate-800/40 hover:border-slate-600'
              }`}
            >
              <input
                type="radio"
                name="risk"
                value={opt.value}
                checked={risk === opt.value}
                onChange={() => setRisk(opt.value)}
                className="sr-only"
              />
              <span className="block font-semibold text-white">{opt.label}</span>
              <span className="mt-1 block text-xs leading-relaxed text-slate-400">
                {opt.description}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        className="w-full rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-6 py-3.5 text-base font-semibold text-navy-950 shadow-lg shadow-gold-400/20 transition hover:brightness-110 active:scale-[0.98]"
      >
        Get My Investment Plan →
      </button>
    </form>
  )
}
