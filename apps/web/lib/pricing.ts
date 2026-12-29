import pricingData from '@/data/pricing.json'

export type MoneyPence = number

export type Agent = { name: string; email: string }

export type Model = {
  id: string
  slug: string
  name: string
  basePricePence: MoneyPence | null
  active: boolean
  category?: string
  notes?: string
  /** Offered a Z wall layout at the same price, without escape doors */
  zWallOption?: boolean
}

export type PackageInclude = { option: string; quantity?: number }

export type Package = {
  id: string
  slug: string
  name: string
  pricePence: MoneyPence
  appliesTo: string[]
  includes: PackageInclude[]
  parameters?: {
    chassis_extension_feet?: {
      choices: number[]
      pricePerFootPence: MoneyPence
      defaultFor?: Record<string, number>
    }
  }
}

export type OptionType = 'boolean' | 'quantity' | 'per_foot'

export type Option = {
  id: string
  slug: string
  name: string
  type: OptionType
  pricePerUnitPence: MoneyPence
  unit?: string
  maxQty?: number
  category?: string
  modelScope?: string[]
  appliesTo?: string[]
  /** Models that have this as standard: the configurator shows it as
   *  included, at no charge, instead of offering it */
  includedOn?: string[]
  /** Models where this only fits with the Z wall layout or a rear chassis
   *  extension of at least 1 ft (lib/configurator/layout.ts) */
  needsRoomOn?: string[]
  dependencies?: string[]
  includedByDefault?: boolean
}

export type RegionConfig = {
  vatRate: number
  currency: string
  markup: number
  exchangeRate: number
}

export type PricingConfig = {
  regionConfig?: Record<string, RegionConfig>
  vatRate: number
  depositDefaultPence: MoneyPence
  agents: Agent[]
  models: Model[]
  packages: Package[]
  options: Option[]
}

/**
 * Load pricing configuration from static JSON.
 * KV-based pricing is available via the admin API routes.
 */
export async function loadPricingConfig(): Promise<PricingConfig> {
  return pricingData as PricingConfig
}
