import pricingData from '@/data/pricing.json'
import type { PricingConfig } from '@/lib/pricing'
import { modelContent } from '@/lib/model-content'

// Configurator Types

export interface PricingOption {
  id: string
  created_at: string
  updated_at: string
  applicable_models: string[] // Array of model codes this option applies to (e.g., ['3.5t', '4.5t'])
  category: string
  subcategory: string | null
  name: string
  description: string | null
  sku: string | null
  price: number
  vat_rate: number
  is_default: boolean
  is_available: boolean
  dependencies: any | null
  incompatible_with: any | null
  display_order: number | null
  image_url: string | null
  // NEW: Weight and Living Area tracking
  weight_kg: number
  living_area_units: number
  per_foot_pricing: boolean
  price_per_foot: number
}

export interface SelectedOption {
  id: string
  name: string
  price: number
  quantity: number
  category: string
  subcategory: string | null
  sku: string | null
  vat_rate: number
  // NEW: Weight and Living Area tracking
  weight_kg: number
  living_area_units: number
  per_foot_pricing: boolean
  price_per_foot: number
  feet_selected?: number // For per_foot_pricing options
}

export interface ConfigurationData {
  // Customer Info
  customerName: string
  customerEmail: string
  customerPhone: string
  agentName?: string
  
  // Vehicle
  model: string
  model_name: string
  base_price: number
  chassisChoice: ChassisChoiceId | null
  chassisCost: number
  deposit: number
  color: string
  
  // Options
  pioneerPackage: boolean
  pioneerHorseArea?: '1ft' | '3ft'
  selected_options: SelectedOption[]
  /** Z wall layout (lib/configurator/layout.ts) */
  zWall?: boolean
  
  // Pricing
  options_total: number
  build_subtotal: number
  total_ex_vat: number
  vat_amount: number
  total_inc_vat: number
  
  // Payment Schedule
  payment_schedule: PaymentSchedule
  
  created_at?: string
  updated_at?: string
}

/** A build saved to compare with another (customer feedback passed on by
 *  Sam, 30 Dec 2026). Holds what lib/configurator/price-quote.ts needs to
 *  price it, and what the store needs to put it back on screen. */
export interface BuildSnapshot {
  model: string
  model_name: string
  chassisChoice: ChassisChoiceId | null
  deposit: number
  color: string
  zWall: boolean
  pioneerPackage: boolean
  selected_options: SelectedOption[]
}

export interface SavedBuild {
  id: string
  build: BuildSnapshot
}

export interface PaymentSchedule {
  deposit: number
  firstPayment: number
  secondPayment: number
  finalPayment: number
  chassisWithVat: number
  buildWithVat: number
  buildBalanceMinusDeposit: number
}

export interface LeadFormData {
  first_name: string
  last_name: string
  email: string
  phone: string
  company?: string
  message?: string
  consent_marketing: boolean
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
}

export interface Model {
  id: string
  slug: string
  name: string
  description: string
  base_price: number | null // null for contact-for-pricing models
  vat_rate: number
  weight_class: string
  range: 'JTH' | 'AEOS' | 'ZENOS' | 'HELIOS'
  range_display: string
  tonnage: '3.5T' | '4.5T' | '7.2T' | '7.5T'
  availability: 'configurable' | 'pre-built' | 'contact-only'
  pioneer_package_eligible: boolean
  features?: string[]
  badge?: string
}

/**
 * The models the configurator offers. Names, prices and descriptions are not
 * typed here: they come from data/pricing.json and lib/model-content.ts, the
 * same data the model and range pages use, so the configurator cannot quote
 * a different price from the website. A model without a price in
 * pricing.json is offered as contact-only.
 */
const CONFIGURATOR_LINEUP: {
  slug: string
  range: Model['range']
  tonnage: Model['tonnage']
  contactOnly?: boolean
  pioneer?: boolean
}[] = [
  { slug: 'principle-35', range: 'JTH', tonnage: '3.5T' },
  { slug: 'professional-35', range: 'JTH', tonnage: '3.5T' },
  { slug: 'progeny-35', range: 'JTH', tonnage: '3.5T' },
  { slug: 'jth-principle-45', range: 'JTH', tonnage: '4.5T' },
  // The Pioneer package is left out for now (Sam, 29 Dec 2026). Put
  // `pioneer: true` back here to offer it again.
  { slug: 'jth-professional-45', range: 'JTH', tonnage: '4.5T' },
  { slug: 'jth-progeny-45', range: 'JTH', tonnage: '4.5T' },
  { slug: 'aeos-discovery-72', range: 'AEOS', tonnage: '7.2T', contactOnly: true },
  { slug: 'helios-75', range: 'HELIOS', tonnage: '7.5T', contactOnly: true },
]

function lineupModel(entry: (typeof CONFIGURATOR_LINEUP)[number]): Model {
  const priced = (pricingData as PricingConfig).models.find(m => m.slug === entry.slug)
  const content = modelContent[entry.slug]
  const pricePence = entry.contactOnly ? null : priced?.basePricePence ?? null
  const contactOnly = pricePence === null

  return {
    id: entry.slug,
    slug: entry.slug,
    name: priced?.name ?? content?.name ?? entry.slug,
    description: content?.description ?? '',
    base_price: contactOnly ? null : pricePence / 100,
    vat_rate: 20,
    weight_class: entry.tonnage.toLowerCase(),
    range: entry.range,
    range_display: entry.range === 'JTH' ? 'JTH Range' : entry.range === 'AEOS' ? 'Aeos Range' : 'Helios Range',
    tonnage: entry.tonnage,
    availability: contactOnly ? 'contact-only' : 'configurable',
    pioneer_package_eligible: entry.pioneer ?? false,
    features: content ? (content.highlights ?? content.features).slice(0, 3) : [],
    badge: contactOnly ? 'Premium Model' : undefined,
  }
}

const AEOS_45: Model = {
  id: 'aeos-45',
  slug: 'aeos-45',
  name: 'AEOS 45',
  description: '4.5 Tonne Pre-Built Package with limited customisation',
  base_price: null, // Contact for pricing
  vat_rate: 20,
  weight_class: '4.5t',
  range: 'AEOS',
  range_display: 'AEOS Range',
  tonnage: '4.5T',
  availability: 'pre-built',
  pioneer_package_eligible: false,
  badge: 'Pre-Built Package',
  features: [
    'Pre-configured build',
    'Limited customisation options',
    'Faster delivery times',
    'Fixed specification package'
  ]
}

export const MODELS: Model[] = [
  ...CONFIGURATOR_LINEUP.filter(e => e.range === 'JTH').map(lineupModel),
  AEOS_45,
  ...CONFIGURATOR_LINEUP.filter(e => e.range !== 'JTH').map(lineupModel),
]

/**
 * The chassis choices a customer picks from. Customers rarely know what a
 * chassis will cost, so the two second-hand choices carry guide figures
 * (representative only, from Sam, 29 Dec 2026). "Not sure yet" and "Brand
 * new" carry no figure: sales price the chassis with the customer. A new
 * chassis depends on the vehicle.
 * Figures are in pounds, ex VAT.
 */
export const CHASSIS_CHOICES = [
  // label: on the choice itself. summary: in the review and emails.
  // note: under a choice with no guide figure.
  { id: 'unknown', label: "I don't know yet", summary: 'Not decided yet', guidePrice: null, note: 'We will price the chassis with you' },
  { id: 'used-budget', label: 'Second-hand, budget', summary: 'Second-hand, budget', guidePrice: 10000, note: null },
  { id: 'used-premium', label: 'Second-hand, premium', summary: 'Second-hand, premium', guidePrice: 20000, note: null },
  // A new chassis's price depends on the vehicle (Sam, 29 Dec 2026)
  { id: 'new', label: 'Brand new', summary: 'Brand new', guidePrice: null, note: 'Price depends on the vehicle. We will price it with you' },
  // Customer feedback passed on by Sam, 30 Dec 2026. No chassis cost from
  // JTH, so the totals are the whole price, not "before the chassis".
  { id: 'own', label: 'I am supplying my own chassis', summary: 'Own chassis', guidePrice: null, note: 'No chassis cost from us. We will check your chassis suits the build' },
] as const

export type ChassisChoiceId = (typeof CHASSIS_CHOICES)[number]['id']
export type ChassisChoice = (typeof CHASSIS_CHOICES)[number]

export function findChassisChoice(id: unknown): ChassisChoice | null {
  return CHASSIS_CHOICES.find(c => c.id === id) ?? null
}

export const OPTION_CATEGORIES = [
  // Same six sections, in the same order, as the December 2026 optional
  // extras price list. Option categories live in data/pricing.json.
  { id: 'exterior', name: 'Paintwork and exterior', icon: 'palette' },
  { id: 'horse-area', name: 'Horse area and safety', icon: 'horse' },
  { id: 'electrical', name: 'Lighting, cameras and electrical', icon: 'zap' },
  { id: 'living-area', name: 'Living and groom’s area', icon: 'home' },
  { id: 'cab', name: 'Cab upgrades', icon: 'sofa' },
  { id: 'chassis', name: 'Chassis and weight upgrades', icon: 'truck' }
] as const

// Available model codes for pricing options - organized by range
export const MODEL_CODES = [
  // JTH 3.5T Range
  { code: 'professional-35', label: 'JTH Professional 3.5T', range: 'JTH 3.5T', description: 'Premium 3.5T model' },
  { code: 'principal-35', label: 'JTH Principal 3.5T', range: 'JTH 3.5T', description: 'Essential 3.5T model' },
  { code: 'progeny-35', label: 'JTH Progeny 3.5T', range: 'JTH 3.5T', description: 'Top-spec 3.5T model' },

  // JTH 4.5T Range
  { code: 'professional-45', label: 'JTH Professional 4.5T', range: 'JTH 4.5T', description: 'Premium 4.5T model' },
  { code: 'principal-45', label: 'JTH Principal 4.5T', range: 'JTH 4.5T', description: 'Essential 4.5T model' },
  { code: 'progeny-45', label: 'JTH Progeny 4.5T', range: 'JTH 4.5T', description: 'Top-spec 4.5T model' },

  // AEOS 4.5T Range
  { code: 'aeos-edge-45', label: 'AEOS Edge 4.5T', range: 'AEOS 4.5T', description: 'AEOS Edge model' },
  { code: 'aeos-freedom-45', label: 'AEOS Freedom 4.5T', range: 'AEOS 4.5T', description: 'AEOS Freedom model' },
  { code: 'aeos-discovery-45', label: 'AEOS Discovery 4.5T', range: 'AEOS 4.5T', description: 'AEOS Discovery model' },

  // Zenos 7.2T Range
  { code: 'zenos-discovery-72', label: 'Zenos Discovery 7.2T', range: 'Zenos 7.2T', description: 'Premium 7.2T model' },

  // Helios 7.5T Range
  { code: 'helios-75', label: 'Helios 7.5T', range: 'Helios 7.5T', description: 'Ultimate 7.5T model' }
] as const

// Model ranges for grouping
export const MODEL_RANGES = [
  { id: 'jth-35', name: 'JTH 3.5T', models: ['professional-35', 'principal-35', 'progeny-35'] },
  { id: 'jth-45', name: 'JTH 4.5T', models: ['professional-45', 'principal-45', 'progeny-45'] },
  { id: 'aeos-45', name: 'AEOS 4.5T', models: ['aeos-edge-45', 'aeos-freedom-45', 'aeos-discovery-45'] },
  { id: 'zenos-72', name: 'Zenos 7.2T', models: ['zenos-discovery-72'] },
  { id: 'helios-75', name: 'Helios 7.5T', models: ['helios-75'] }
] as const

// Pioneer Package configuration
export const PIONEER_PACKAGE = {
  id: 'pioneer-package',
  name: 'Pioneer Package',
  price: 10800,
  description: 'Complete package including L4 surcharge, 4.5T uprating, tack locker, cabinets, seating, sink/hob, water, fridge, windows (2x), blinds (2x), wood internals, leisure battery, 240v hookup',
  includedOptions: [
    'L4 Surcharge',
    '4.5T Uprating',
    'Tack Locker',
    'Cabinets',
    'Seating',
    'Sink/Hob',
    'Water',
    'Fridge',
    'Windows',
    'Blinds',
    'Wood Internals',
    'Leisure Battery',
    '240v Hookup'
  ]
}

export type OptionCategory = typeof OPTION_CATEGORIES[number]['id']

// =============================================================================
// NEW: Weight, Living Area, and Admin Management Types
// =============================================================================

export interface ModelSpecification {
  id: string
  created_at: string
  updated_at: string
  model_code: string
  model_name: string
  tonnage: '3.5T' | '4.5T' | '7.2T' | '7.5T'
  gross_vehicle_weight_kg: number
  unladen_weight_kg: number
  target_payload_kg: number
  warning_threshold_kg: number
  standard_living_units: number
  units_per_foot_extension: number
  suggested_upgrade_model: string | null
  is_active: boolean
}

export interface WeightCalculation {
  base_vehicle_weight_kg: number
  options_total_weight_kg: number
  total_weight_kg: number
  remaining_payload_kg: number
  payload_percentage_used: number
  weight_warning_triggered: boolean
  suggested_upgrade_model: string | null
}

export interface LivingAreaCalculation {
  living_area_units_used: number
  standard_units_available: number
  extension_feet_required: number
  extension_units_provided: number
  total_units_available: number
  units_remaining: number
  auto_added_extension_cost: number
}

export interface ConfigurationCalculation {
  id: string
  created_at: string
  configuration_id: string | null
  lead_id: string | null

  // Weight calculations
  weight: WeightCalculation

  // Living area calculations
  living_area: LivingAreaCalculation

  // Pricing breakdown
  chassis_extension_cost: number
  options_total: number
  total_ex_vat: number
  vat_amount: number
  total_inc_vat: number

  // Metadata
  calculation_version: string
  calculation_warnings: CalculationWarning[]
  calculation_notes: string | null
}

export interface CalculationWarning {
  type: 'weight' | 'living_area' | 'price' | 'compatibility'
  severity: 'info' | 'warning' | 'error'
  message: string
  suggested_action?: string
}

export interface PricingHistory {
  id: string
  created_at: string
  option_id: string
  old_price: number | null
  new_price: number | null
  old_price_per_foot: number | null
  new_price_per_foot: number | null
  old_weight_kg: number | null
  new_weight_kg: number | null
  old_living_area_units: number | null
  new_living_area_units: number | null
  old_is_available: boolean | null
  new_is_available: boolean | null
  changed_by: string | null
  change_reason: string | null
  change_metadata: any | null
}

export interface ScheduledPricing {
  id: string
  created_at: string
  updated_at: string
  option_id: string
  effective_date: string
  new_price: number | null
  new_price_per_foot: number | null
  new_weight_kg: number | null
  new_living_area_units: number | null
  new_is_available: boolean | null
  status: 'pending' | 'applied' | 'cancelled'
  applied_at: string | null
  scheduled_by: string | null
  notes: string | null
}

// Admin management types
export interface PricingOptionUpdate {
  applicable_models?: string[]
  name?: string
  description?: string
  sku?: string
  price?: number
  price_per_foot?: number
  weight_kg?: number
  living_area_units?: number
  per_foot_pricing?: boolean
  vat_rate?: number
  is_default?: boolean
  is_available?: boolean
  dependencies?: any
  incompatible_with?: any
  display_order?: number
  image_url?: string
}

export interface BulkPricingImport {
  option_id?: string // If provided, updates existing; otherwise creates new
  applicable_models: string // Comma-separated model codes (e.g., "3.5t,4.5t,7.2t")
  category: string
  subcategory?: string
  name: string
  description?: string
  sku?: string
  price: number
  price_per_foot?: number
  weight_kg?: number
  living_area_units?: number
  per_foot_pricing?: boolean
  vat_rate?: number
  is_default?: boolean
  is_available?: boolean
  display_order?: number
}

export interface BulkImportResult {
  success: boolean
  total_rows: number
  created: number
  updated: number
  failed: number
  errors: Array<{
    row: number
    error: string
    data?: BulkPricingImport
  }>
}