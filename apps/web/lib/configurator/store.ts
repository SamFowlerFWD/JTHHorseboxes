// Zustand Store for Configurator State Management

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { type Region, getRegionConfig } from './region'
import type {
  ConfigurationData,
  SelectedOption,
  Model,
  LeadFormData,
  PricingOption,
  PaymentSchedule,
  ModelSpecification,
  WeightCalculation,
  LivingAreaCalculation,
  CalculationWarning,
  ChassisChoiceId,
  BuildSnapshot,
  SavedBuild
} from './types'
import { PIONEER_PACKAGE, MODELS, findChassisChoice } from './types'
import pricingData from '@/data/pricing.json'
import { offersZWall, needsRoom, hasRoom, joinNames, EXTENSION_OPTION_ID } from './layout'
import type { PricingConfig } from '@/lib/pricing'

/** Drops the extras that need the Z wall or a rear extension when neither
 *  is chosen, so the screen never charges for one that cannot be built */
function withRoomChecked(
  options: SelectedOption[],
  modelSlug: string,
  zWall: boolean
): SelectedOption[] {
  const feet = options.find(o => o.id === EXTENSION_OPTION_ID)?.quantity ?? 0
  if (hasRoom(zWall, feet)) return options
  return options.filter(o => !needsRoom(o.id, modelSlug))
}

/** True if the configurator offers this extra on this model now. A saved
 *  session can hold one that has since been taken out, such as the wheel
 *  arch covers, or made standard on its model, such as the Professional's
 *  padding (29 Dec 2026). */
/** What to tell a customer when extras came off because there is no
 *  longer room for them, or null if none did */
function roomNoticeFor(before: SelectedOption[], after: SelectedOption[], modelSlug: string): string | null {
  const gone = before.filter(o => !after.includes(o))
  if (!gone.length) return null
  const fix = offersZWall(modelSlug)
    ? 'the Z wall layout or a rear chassis extension of 1 ft or more'
    : 'a rear chassis extension of 1 ft or more'
  const names = joinNames(gone.map(o => o.name))
  return `We took off the ${names}, because ${gone.length > 1 ? 'they need' : 'it needs'} ${fix}.`
}

/** Up to four builds in all: the one on screen and three saved */
export const MAX_SAVED_BUILDS = 3

const newBuildId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** The build on screen, as saved to compare with another */
function snapshotOf(state: ConfiguratorState): BuildSnapshot | null {
  const model = state.selectedModel
  if (!model) return null
  const configurable = model.availability === 'configurable'
  return {
    model: model.slug,
    model_name: model.name,
    chassisChoice: configurable ? state.chassisChoice : null,
    deposit: configurable ? state.deposit : 0,
    color: state.color,
    zWall: offersZWall(model.slug) && state.zWall,
    pioneerPackage: false,
    selected_options: configurable ? state.selectedOptions.map(o => ({ ...o })) : [],
  }
}

function isOffered(optionId: string, modelSlug: string): boolean {
  const opt = (pricingData as PricingConfig).options.find(o => o.id === optionId)
  return (
    !!opt &&
    (!opt.appliesTo?.length || opt.appliesTo.includes(modelSlug)) &&
    !opt.includedOn?.includes(modelSlug)
  )
}
import {
  calculateConfiguration,
  getChassisExtensionPricePerFoot
} from './engines'

interface ConfiguratorState {
  // Customer Information
  customerName: string
  customerEmail: string
  customerPhone: string
  agentName: string

  // Vehicle & Chassis
  selectedModel: Model | null
  basePrice: number
  chassisChoice: ChassisChoiceId | null
  chassisCost: number
  deposit: number
  color: string

  // Options
  pioneerPackage: boolean
  pioneerHorseArea: '1ft' | '3ft' | null
  /** Z wall layout, on models that offer it (lib/configurator/layout.ts) */
  zWall: boolean
  selectedOptions: SelectedOption[]
  availableOptions: PricingOption[]
  /** Says which extras came off when there stopped being room for them */
  roomNotice: string | null
  /** Builds saved to compare with the one on screen, sent with it */
  savedBuilds: SavedBuild[]

  // Pricing
  optionsTotal: number
  buildSubtotal: number
  totalExVat: number
  vatAmount: number
  totalIncVat: number

  // Payment Schedule
  paymentSchedule: PaymentSchedule

  // NEW: Model Specifications & Advanced Calculations
  modelSpecification: ModelSpecification | null
  weightCalculation: WeightCalculation | null
  livingAreaCalculation: LivingAreaCalculation | null
  calculationWarnings: CalculationWarning[]
  chassisExtensionPricePerFoot: number

  // Region
  region: Region
  vatRate: number

  // UI State
  activeCategory: string
  currentStep: number
  isLoading: boolean
  error: string | null

  // Actions - Region
  setRegion: (region: Region) => void

  // Actions - Customer
  setCustomerInfo: (info: { name?: string; email?: string; phone?: string; agent?: string }) => void

  // Actions - Vehicle
  setModel: (model: Model) => void
  setChassisCost: (cost: number) => void
  setChassisChoice: (choice: ChassisChoiceId) => void
  setDeposit: (deposit: number) => void
  setColor: (color: string) => void

  // Actions - Options
  setPioneerPackage: (enabled: boolean, horseArea?: '1ft' | '3ft') => void
  setZWall: (on: boolean) => void
  /** Adds an extra that needs room, with the 1 ft extension or the Z wall */
  addWithRoom: (option: PricingOption, via: 'extension' | 'zWall') => void
  saveBuildAndStartAnother: () => void
  openSavedBuild: (id: string) => void
  removeSavedBuild: (id: string) => void
  getBuildSnapshot: () => BuildSnapshot | null
  addOption: (option: PricingOption, quantity?: number) => void
  removeOption: (optionId: string) => void
  updateOptionQuantity: (optionId: string, quantity: number) => void
  setAvailableOptions: (options: PricingOption[]) => void

  // Actions - UI
  setActiveCategory: (category: string) => void
  setCurrentStep: (step: number) => void

  // Actions - Calculations
  calculateTotals: () => void
  calculatePaymentSchedule: () => void

  // NEW: Actions - Model Specifications & Advanced Calculations
  loadModelSpecification: (modelCode: string) => Promise<void>
  recalculateAll: () => void
  setChassisExtensionPricePerFoot: (price: number) => void

  // Actions - State Management
  resetConfiguration: () => void
  getConfiguration: () => ConfigurationData | null
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useConfiguratorStore = create<ConfiguratorState>()(
  persist(
    (set, get) => ({
      // Initial state - Customer
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      agentName: '',
      
      // Initial state - Vehicle
      selectedModel: null,
      basePrice: 0,
      chassisChoice: null,
      chassisCost: 0,
      deposit: 5000, // Default £5,000 deposit
      color: '',
      
      // Initial state - Options
      pioneerPackage: false,
      pioneerHorseArea: null,
      zWall: false,
      selectedOptions: [],
      availableOptions: [],
      roomNotice: null,
      savedBuilds: [],
      
      // Initial state - Pricing
      optionsTotal: 0,
      buildSubtotal: 0,
      totalExVat: 0,
      vatAmount: 0,
      totalIncVat: 0,
      
      // Initial state - Payment Schedule
      paymentSchedule: {
        deposit: 5000,
        firstPayment: 0,
        secondPayment: 0,
        finalPayment: 0,
        chassisWithVat: 0,
        buildWithVat: 0,
        buildBalanceMinusDeposit: 0
      },

      // Initial state - Model Specifications & Advanced Calculations
      modelSpecification: null,
      weightCalculation: null,
      livingAreaCalculation: null,
      calculationWarnings: [],
      chassisExtensionPricePerFoot: 1000, // Default £1000 per foot

      // Initial state - Region
      region: 'GB' as Region,
      vatRate: 0.20,

      // Initial state - UI
      activeCategory: 'exterior',
      currentStep: 1,
      isLoading: false,
      error: null,

      // Set region and update VAT rate
      setRegion: (region: Region) => {
        const config = getRegionConfig(region)
        set({ region, vatRate: config.vatRate })
        // Recalculate if a model is selected
        if (get().selectedModel) {
          get().recalculateAll()
        }
      },

      // Set customer information
      setCustomerInfo: (info) => {
        set((state) => ({
          customerName: info.name ?? state.customerName,
          customerEmail: info.email ?? state.customerEmail,
          customerPhone: info.phone ?? state.customerPhone,
          agentName: info.agent ?? state.agentName
        }))
      },

      // Set the selected model
      setModel: (model: Model | null) => {
        if (!model) {
          set({
            selectedModel: null,
            basePrice: 0,
            selectedOptions: [],
            pioneerPackage: false,
            pioneerHorseArea: null,
            zWall: false,
            modelSpecification: null,
            weightCalculation: null,
            livingAreaCalculation: null,
            calculationWarnings: [],
            error: null
          })
          return
        }

        // Extras chosen for the last model are kept where this one offers
        // them, so a customer can switch models to compare without starting
        // again (customer feedback passed on by Sam, 30 Dec 2026). Extras
        // that are standard on this model drop out, as they are included.
        const carried = model.availability === 'configurable'
          ? get().selectedOptions.filter(o => isOffered(o.id, model.slug))
          : []
        const kept = withRoomChecked(carried, model.slug, false)
        set({
          selectedModel: model,
          basePrice: model.base_price || 0,
          selectedOptions: kept,
          roomNotice: roomNoticeFor(carried, kept, model.slug),
          pioneerPackage: false,
          pioneerHorseArea: null,
          zWall: false,
          error: null
        })

        // The weight and living-area checks (loadModelSpecification and
        // lib/configurator/engines.ts) need a model-specs API that was never
        // built, so they are not called: the failed request put an error on
        // screen. Call loadModelSpecification here once that API exists.

        // Only calculate totals for configurable models with pricing
        if (model.availability === 'configurable' && model.base_price !== null) {
          get().calculateTotals()
        }
      },

      // Set chassis cost
      setChassisCost: (cost: number) => {
        set({ chassisCost: cost })
        get().calculateTotals()
      },

      // Pick a chassis choice. Its guide figure, if it has one, becomes the
      // chassis cost; "not sure yet" and "brand new" leave it at nothing.
      setChassisChoice: (choice: ChassisChoiceId) => {
        const found = findChassisChoice(choice)
        if (!found) return
        set({ chassisChoice: found.id, chassisCost: found.guidePrice ?? 0 })
        get().calculateTotals()
      },

      // Set deposit
      setDeposit: (deposit: number) => {
        set({ deposit })
        get().calculatePaymentSchedule()
      },

      // Set color
      setColor: (color: string) => {
        set({ color })
      },

      // Choose the Z wall layout, on models that offer it
      setZWall: (on: boolean) => {
        const { selectedModel, selectedOptions } = get()
        if (!selectedModel || !offersZWall(selectedModel.slug)) return
        const kept = withRoomChecked(selectedOptions, selectedModel.slug, on)
        set({
          zWall: on,
          selectedOptions: kept,
          roomNotice: roomNoticeFor(selectedOptions, kept, selectedModel.slug),
        })
        get().recalculateAll()
      },

      addWithRoom: (option: PricingOption, via: 'extension' | 'zWall') => {
        const { selectedModel: model, selectedOptions, availableOptions } = get()
        if (!model) return
        if (via === 'zWall') {
          if (!offersZWall(model.slug)) return
          set({ zWall: true })
        } else if (selectedOptions.some(o => o.id === EXTENSION_OPTION_ID)) {
          set({
            selectedOptions: selectedOptions.map(o =>
              o.id === EXTENSION_OPTION_ID ? { ...o, quantity: Math.max(1, o.quantity) } : o
            ),
          })
        } else {
          const extension = availableOptions.find(o => o.id === EXTENSION_OPTION_ID)
          if (!extension) return
          get().addOption(extension, 1)
        }
        get().addOption(option, 1)
      },

      saveBuildAndStartAnother: () => {
        const snapshot = snapshotOf(get())
        const { savedBuilds } = get()
        if (!snapshot || savedBuilds.length >= MAX_SAVED_BUILDS) return
        set({
          savedBuilds: [...savedBuilds, { id: newBuildId(), build: snapshot }],
          roomNotice: null,
          currentStep: 2,
        })
      },

      // Puts a saved build back on screen to change it. The build that was
      // on screen takes its place in the saved list, so nothing is lost.
      openSavedBuild: (id: string) => {
        const { savedBuilds } = get()
        const target = savedBuilds.find(b => b.id === id)
        if (!target) return
        const model = MODELS.find(m => m.slug === target.build.model)
        if (!model) return
        const current = snapshotOf(get())
        const chassis = findChassisChoice(target.build.chassisChoice)
        const zWall = offersZWall(model.slug) && target.build.zWall === true
        const options = model.availability === 'configurable'
          ? withRoomChecked(target.build.selected_options.filter(o => isOffered(o.id, model.slug)), model.slug, zWall)
          : []
        set({
          savedBuilds: savedBuilds.flatMap(b =>
            b.id !== id ? [b] : current ? [{ id: newBuildId(), build: current }] : []
          ),
          selectedModel: model,
          basePrice: model.base_price || 0,
          chassisChoice: chassis?.id ?? null,
          chassisCost: chassis?.guidePrice ?? 0,
          deposit: target.build.deposit || 5000,
          color: target.build.color || '',
          zWall,
          pioneerPackage: false,
          pioneerHorseArea: null,
          selectedOptions: options,
          roomNotice: null,
          error: null,
        })
        get().recalculateAll()
      },

      removeSavedBuild: (id: string) => {
        set({ savedBuilds: get().savedBuilds.filter(b => b.id !== id) })
      },

      getBuildSnapshot: () => snapshotOf(get()),

      // Set Pioneer Package
      setPioneerPackage: (enabled: boolean, horseArea?: '1ft' | '3ft') => {
        const state = get()
        const { selectedModel, availableOptions } = state
        
        if (!selectedModel) return
        
        // Only allow Pioneer Package for eligible 4.5T models
        if (!selectedModel.pioneer_package_eligible) {
          console.warn('Pioneer Package not available for this model')
          return
        }
        
        set({ 
          pioneerPackage: enabled,
          pioneerHorseArea: enabled ? (horseArea || null) : null
        })
        
        if (enabled) {
          // Auto-select included options for Pioneer Package
          const pioneerOptions = PIONEER_PACKAGE.includedOptions
          const currentOptions = state.selectedOptions
          
          pioneerOptions.forEach(optionName => {
            const option = availableOptions.find(o => 
              o.name.toLowerCase().includes(optionName.toLowerCase())
            )
            if (option && !currentOptions.find(o => o.id === option.id)) {
              get().addOption(option, optionName.includes('Window') || optionName.includes('Blind') ? 2 : 1)
            }
          })
        } else {
          // Remove Pioneer Package options when disabled
          const pioneerOptions = PIONEER_PACKAGE.includedOptions
          const currentOptions = state.selectedOptions
          
          const filteredOptions = currentOptions.filter(option => {
            return !pioneerOptions.some(pioneerOption => 
              option.name.toLowerCase().includes(pioneerOption.toLowerCase())
            )
          })
          
          set({ selectedOptions: filteredOptions })
        }
        
        // Only recalculate totals for configurable models
        if (selectedModel.availability === 'configurable' && selectedModel.base_price !== null) {
          get().recalculateAll()
        }
      },

      // Add an option to the configuration
      addOption: (option: PricingOption, quantity: number = 1) => {
        // Standard on this model: included, never charged
        if (option.is_default) return
        set({ roomNotice: null })
        const currentOptions = get().selectedOptions
        // Needs the Z wall or a rear extension, and neither is chosen
        const { selectedModel: model, zWall } = get()
        if (model && needsRoom(option.id, model.slug)) {
          const feet = currentOptions.find(o => o.id === EXTENSION_OPTION_ID)?.quantity ?? 0
          if (!hasRoom(zWall, feet)) return
        }

        // Check if option already exists
        const existingIndex = currentOptions.findIndex(o => o.id === option.id)

        if (existingIndex >= 0) {
          // Update quantity if option exists
          const updatedOptions = [...currentOptions]
          updatedOptions[existingIndex].quantity = quantity
          set({ selectedOptions: updatedOptions })
        } else {
          // Add new option - include weight and living area properties
          const newOption: SelectedOption = {
            id: option.id,
            name: option.name,
            price: option.price,
            quantity,
            category: option.category,
            subcategory: option.subcategory,
            sku: option.sku,
            vat_rate: option.vat_rate,
            weight_kg: option.weight_kg,
            living_area_units: option.living_area_units,
            per_foot_pricing: option.per_foot_pricing,
            price_per_foot: option.price_per_foot,
            feet_selected: 0 // Default to 0, can be updated later
          }

          set({
            selectedOptions: [...currentOptions, newOption],
            error: null
          })
        }

        // Handle dependencies (e.g., Fridge requires Battery)
        if (option.dependencies) {
          const deps = typeof option.dependencies === 'string'
            ? JSON.parse(option.dependencies)
            : option.dependencies

          if (deps.requires) {
            deps.requires.forEach((depName: string) => {
              const depOption = get().availableOptions.find(o =>
                o.name.toLowerCase().includes(depName.toLowerCase())
              )
              if (depOption && !currentOptions.find(o => o.id === depOption.id)) {
                get().addOption(depOption)
              }
            })
          }
        }

        // Trigger comprehensive recalculation (includes weight, living area, and pricing)
        get().recalculateAll()
      },

      // Remove an option from the configuration
      removeOption: (optionId: string) => {
        const { selectedOptions: currentOptions, selectedModel: model, zWall } = get()
        const remaining = currentOptions.filter(o => o.id !== optionId)
        const kept = model ? withRoomChecked(remaining, model.slug, zWall) : remaining
        set({
          selectedOptions: kept,
          roomNotice: model ? roomNoticeFor(remaining, kept, model.slug) : null,
          error: null
        })
        // Trigger comprehensive recalculation
        get().recalculateAll()
      },

      // Update option quantity
      updateOptionQuantity: (optionId: string, quantity: number) => {
        const currentOptions = get().selectedOptions
        const updatedOptions = currentOptions.map(option =>
          option.id === optionId ? { ...option, quantity } : option
        )
        const { selectedModel: model, zWall } = get()
        const kept = model ? withRoomChecked(updatedOptions, model.slug, zWall) : updatedOptions
        set({
          selectedOptions: kept,
          roomNotice: model ? roomNoticeFor(updatedOptions, kept, model.slug) : null,
        })
        // Trigger comprehensive recalculation
        get().recalculateAll()
      },

      // Set available options from database
      setAvailableOptions: (options: PricingOption[]) => {
        set({ availableOptions: options })

        // Auto-detect chassis extension price from options
        const extensionPrice = getChassisExtensionPricePerFoot(options)
        if (extensionPrice !== 1000) { // If we found a real price (not default)
          set({ chassisExtensionPricePerFoot: extensionPrice })
        }
      },

      // Set the active category for UI display
      setActiveCategory: (category: string) => {
        set({ activeCategory: category })
      },

      // Set current step
      setCurrentStep: (step: number) => {
        set({ currentStep: step })
      },

      // Calculate totals including VAT
      calculateTotals: () => {
        const state = get()
        const { selectedModel, selectedOptions, basePrice, pioneerPackage } = state
        
        if (!selectedModel) {
          set({ 
            optionsTotal: 0,
            buildSubtotal: 0,
            totalExVat: 0,
            vatAmount: 0,
            totalIncVat: 0
          })
          return
        }

        // Only calculate for configurable models with pricing
        if (selectedModel.availability !== 'configurable' || selectedModel.base_price === null) {
          set({ 
            optionsTotal: 0,
            buildSubtotal: 0,
            totalExVat: 0,
            vatAmount: 0,
            totalIncVat: 0
          })
          return
        }

        // Calculate options total (including quantities)
        let optionsTotal = selectedOptions.reduce((sum, option) => 
          sum + (option.price * option.quantity), 0
        )
        
        // Add Pioneer Package if selected and model is eligible
        if (pioneerPackage && selectedModel.pioneer_package_eligible) {
          optionsTotal += PIONEER_PACKAGE.price
        }
        
        // Build subtotal is base price + options
        const buildSubtotal = basePrice + optionsTotal
        
        // Total ex VAT includes chassis cost
        const totalExVat = buildSubtotal + state.chassisCost
        
        // Calculate VAT
        const vatAmount = totalExVat * state.vatRate
        const totalIncVat = totalExVat + vatAmount

        set({ 
          optionsTotal,
          buildSubtotal,
          totalExVat,
          vatAmount,
          totalIncVat
        })
        
        // Recalculate payment schedule
        get().calculatePaymentSchedule()
      },

      // Calculate payment schedule based on Google Apps Script logic
      calculatePaymentSchedule: () => {
        const state = get()
        const { selectedModel, chassisCost, basePrice, optionsTotal, pioneerPackage, deposit } = state

        // Only calculate payment schedule for configurable models with pricing
        if (!selectedModel || selectedModel.availability !== 'configurable' || selectedModel.base_price === null) {
          set({
            paymentSchedule: {
              deposit: 0,
              firstPayment: 0,
              secondPayment: 0,
              finalPayment: 0,
              chassisWithVat: 0,
              buildWithVat: 0,
              buildBalanceMinusDeposit: 0
            }
          })
          return
        }

        // Calculate chassis with VAT
        const chassisWithVat = chassisCost * (1 + state.vatRate)

        // Calculate build total with VAT
        let buildTotal = basePrice + optionsTotal
        if (pioneerPackage && selectedModel.pioneer_package_eligible) {
          buildTotal += PIONEER_PACKAGE.price
        }
        const buildWithVat = buildTotal * (1 + state.vatRate)

        // Build balance minus deposit
        const buildBalanceMinusDeposit = buildWithVat - deposit

        // Payment per third
        const buildPaymentPerThird = buildBalanceMinusDeposit / 3

        // Payment schedule
        const paymentSchedule: PaymentSchedule = {
          deposit,
          firstPayment: buildPaymentPerThird + chassisWithVat,
          secondPayment: buildPaymentPerThird,
          finalPayment: buildPaymentPerThird,
          chassisWithVat,
          buildWithVat,
          buildBalanceMinusDeposit
        }

        set({ paymentSchedule })
      },

      // NEW: Load model specification from API
      loadModelSpecification: async (modelCode: string) => {
        try {
          set({ isLoading: true })

          const response = await fetch(`/api/ops/pricing/model-specs?model=${modelCode}`)

          if (!response.ok) {
            throw new Error(`Failed to load model specification: ${response.statusText}`)
          }

          const modelSpec: ModelSpecification = await response.json()

          set({
            modelSpecification: modelSpec,
            isLoading: false
          })

          // Trigger recalculation with new model specs
          get().recalculateAll()
        } catch (error) {
          console.error('Error loading model specification:', error)
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Failed to load model specification'
          })
        }
      },

      // NEW: Comprehensive recalculation using calculation engines
      recalculateAll: () => {
        const state = get()
        const { selectedModel, modelSpecification, selectedOptions, pioneerPackage, chassisExtensionPricePerFoot, availableOptions } = state

        // Only run advanced calculations if we have model specification
        if (!modelSpecification || !selectedModel) {
          // Fall back to basic calculation
          get().calculateTotals()
          return
        }

        // Auto-detect chassis extension price if not already set
        let extensionPrice = chassisExtensionPricePerFoot
        if (extensionPrice === 1000 && availableOptions.length > 0) {
          // Try to get actual price from available options
          extensionPrice = getChassisExtensionPricePerFoot(availableOptions)
          set({ chassisExtensionPricePerFoot: extensionPrice })
        }

        // Run comprehensive calculation from engines.ts
        const result = calculateConfiguration({
          modelSpec: modelSpecification,
          selectedOptions,
          pioneerPackageEnabled: pioneerPackage,
          pioneerPackageCost: PIONEER_PACKAGE.price,
          chassisExtensionPricePerFoot: extensionPrice,
          vatRate: state.vatRate
        })

        // Update state with calculation results
        set({
          weightCalculation: result.weight,
          livingAreaCalculation: result.living_area,
          calculationWarnings: result.warnings,

          // Update pricing with auto-added chassis extension
          optionsTotal: result.pricing.options_total,
          buildSubtotal: result.pricing.build_subtotal + state.basePrice,
          totalExVat: result.pricing.total_ex_vat + state.basePrice + state.chassisCost,
          vatAmount: (result.pricing.total_ex_vat + state.basePrice + state.chassisCost) * state.vatRate,
          totalIncVat: (result.pricing.total_ex_vat + state.basePrice + state.chassisCost) * (1 + state.vatRate)
        })

        // Recalculate payment schedule with updated totals
        get().calculatePaymentSchedule()
      },

      // NEW: Set chassis extension price per foot
      setChassisExtensionPricePerFoot: (price: number) => {
        set({ chassisExtensionPricePerFoot: price })
        // Trigger recalculation as this affects living area costs
        get().recalculateAll()
      },

      // Reset the entire configuration
      resetConfiguration: () => {
        set({
          // Customer
          customerName: '',
          customerEmail: '',
          customerPhone: '',
          agentName: '',

          // Vehicle
          selectedModel: null,
          basePrice: 0,
          chassisCost: 0,
          deposit: 5000,
          color: '',

          // Options
          pioneerPackage: false,
          pioneerHorseArea: null,
          zWall: false,
          selectedOptions: [],
          roomNotice: null,
          // A full start again, details and all, so saved builds go too
          savedBuilds: [],

          // Pricing
          optionsTotal: 0,
          buildSubtotal: 0,
          totalExVat: 0,
          vatAmount: 0,
          totalIncVat: 0,

          // Payment Schedule
          paymentSchedule: {
            deposit: 5000,
            firstPayment: 0,
            secondPayment: 0,
            finalPayment: 0,
            chassisWithVat: 0,
            buildWithVat: 0,
            buildBalanceMinusDeposit: 0
          },

          // Model Specifications & Advanced Calculations
          modelSpecification: null,
          weightCalculation: null,
          livingAreaCalculation: null,
          calculationWarnings: [],
          chassisExtensionPricePerFoot: 1000,

          // UI
          activeCategory: 'exterior',
          currentStep: 1,
          error: null
        })
      },

      // Get the current configuration as a data object
      getConfiguration: () => {
        const state = get()
        const { selectedModel } = state
        
        if (!selectedModel) {
          return null
        }

        const configuration: ConfigurationData = {
          // Customer
          customerName: state.customerName,
          customerEmail: state.customerEmail,
          customerPhone: state.customerPhone,
          agentName: state.agentName,
          
          // Vehicle
          model: selectedModel.slug,
          model_name: selectedModel.name,
          base_price: state.basePrice,
          chassisChoice: selectedModel.availability === 'configurable' ? state.chassisChoice : null,
          chassisCost: selectedModel.availability === 'configurable' ? state.chassisCost : 0,
          deposit: selectedModel.availability === 'configurable' ? state.deposit : 0,
          color: state.color,
          
          // Options - only for configurable models
          pioneerPackage: selectedModel.pioneer_package_eligible ? state.pioneerPackage : false,
          pioneerHorseArea: (selectedModel.pioneer_package_eligible && state.pioneerPackage) ? state.pioneerHorseArea || undefined : undefined,
          selected_options: selectedModel.availability === 'configurable' ? state.selectedOptions : [],
          zWall: offersZWall(selectedModel.slug) ? state.zWall : false,
          
          // Pricing - only calculate for configurable models
          options_total: selectedModel.availability === 'configurable' ? state.optionsTotal : 0,
          build_subtotal: selectedModel.availability === 'configurable' ? state.buildSubtotal : 0,
          total_ex_vat: selectedModel.availability === 'configurable' ? state.totalExVat : 0,
          vat_amount: selectedModel.availability === 'configurable' ? state.vatAmount : 0,
          total_inc_vat: selectedModel.availability === 'configurable' ? state.totalIncVat : 0,
          
          // Payment Schedule
          payment_schedule: state.paymentSchedule,
          
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }

        return configuration
      },

      // Set loading state
      setLoading: (loading: boolean) => {
        set({ isLoading: loading })
      },

      // Set error state
      setError: (error: string | null) => {
        set({ error })
      }
    }),
    {
      name: 'jth-configurator',
      // Version 1 (29 Dec 2026): the chassis is now a choice, not a typed
      // figure, and the Pioneer package is off. Older saved sessions drop
      // their chassis figure and any Pioneer pick.
      version: 1,
      migrate: (persisted, version) => {
        const p = (persisted ?? {}) as Record<string, unknown>
        if (version < 1) {
          const hadPioneer = p.pioneerPackage === true
          return {
            ...p,
            chassisChoice: null,
            chassisCost: 0,
            pioneerPackage: false,
            pioneerHorseArea: null,
            // Pioneer filled in its own extras, some no longer sold
            selectedOptions: hadPioneer ? [] : p.selectedOptions,
          }
        }
        return p
      },
      // A saved session keeps a copy of the model it picked. Swap it for the
      // current one, so a price or name changed since is not kept.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ConfiguratorState>
        const slug = p.selectedModel?.slug
        const model = slug
          ? MODELS.find(m => m.slug === slug || m.slug === `jth-${slug}`) ?? null
          : null
        const chassis = findChassisChoice(p.chassisChoice)
        return {
          ...current,
          ...p,
          selectedModel: model,
          basePrice: model?.base_price ?? 0,
          chassisChoice: chassis?.id ?? null,
          chassisCost: chassis?.guidePrice ?? 0,
          // The sales agent choice was removed (Sam, 29 Dec 2026)
          agentName: '',
          roomNotice: null,
          savedBuilds: Array.isArray(p.savedBuilds)
            ? p.savedBuilds
                .filter(b => !!b && typeof b.id === 'string' && !!b.build && MODELS.some(m => m.slug === b.build.model)
                  && Array.isArray(b.build.selected_options))
                .slice(0, MAX_SAVED_BUILDS)
            : [],
          zWall: !!model && offersZWall(model.slug) && p.zWall === true,
          selectedOptions: model
            ? withRoomChecked(
                (p.selectedOptions ?? []).filter(o => isOffered(o.id, model.slug)),
                model.slug,
                offersZWall(model.slug) && p.zWall === true
              )
            : [],
        }
      },
      partialize: (state) => ({
        // Customer
        customerName: state.customerName,
        customerEmail: state.customerEmail,
        customerPhone: state.customerPhone,
        
        // Vehicle
        selectedModel: state.selectedModel,
        basePrice: state.basePrice,
        chassisChoice: state.chassisChoice,
        chassisCost: state.chassisCost,
        deposit: state.deposit,
        color: state.color,
        
        // Options
        pioneerPackage: state.pioneerPackage,
        pioneerHorseArea: state.pioneerHorseArea,
        zWall: state.zWall,
        selectedOptions: state.selectedOptions,
        savedBuilds: state.savedBuilds,
        
        // Current step
        currentStep: state.currentStep
      })
    }
  )
)