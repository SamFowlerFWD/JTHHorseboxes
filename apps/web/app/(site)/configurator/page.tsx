'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useConfiguratorStore } from '@/lib/configurator/store'
import { MODELS, findChassisChoice } from '@/lib/configurator/types'
import { getRegionFromCookie } from '@/lib/configurator/region'
import { useRegionPricing } from '@/lib/configurator/hooks'
import { formatPrice } from '@/lib/configurator/calculations'
import { ArrowLeft, Save, Send, Info } from 'lucide-react'

// Import new components
import CustomerInfoStep from './components/CustomerInfoStep'
import VehicleChassisStep from './components/VehicleChassisStep'
import DepositStep from './components/DepositStep'
import OptionsStep from './components/OptionsStep'
import ReviewStep from './components/ReviewStep'

export default function ConfiguratorPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { region, config: regionConfig } = useRegionPricing()

  const {
    currentStep,
    setCurrentStep,
    selectedModel,
    setAvailableOptions,
    getConfiguration,
    resetConfiguration,
    setLoading,
    setError,
    setRegion,
    error,
    isLoading,
    customerEmail,
    totalExVat,
    chassisChoice
  } = useConfiguratorStore()

  // The running total in the header, so every extra shows what it does to
  // the price (customer feedback passed on by Sam, 30 Dec 2026)
  const chassis = findChassisChoice(chassisChoice)
  const showRunningTotal = currentStep >= 2 && selectedModel?.availability === 'configurable'
  const runningTotalLabel = chassis && chassis.guidePrice === null && chassis.id !== 'own'
    ? 'Total before the chassis, ex VAT'
    : 'Total so far, ex VAT'

  // Sync region from cookie into the store on mount
  useEffect(() => {
    const cookieRegion = getRegionFromCookie()
    setRegion(cookieRegion)
  }, [])

  // The browser loads the visitor's saved session as the page starts, which
  // the server cannot see. Drawing it straight away made the first draw
  // differ from the server's, and React kept the server's greyed-out Next
  // and Previous buttons: Next stayed stuck for anyone coming back or
  // refreshing (29 Dec 2026). So the configurator is drawn once mounted.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Open each step at the top of the page. Next and Previous sit at the
  // bottom, so without this the new step showed its foot first (James
  // Taylor Roberts, 29 Dec 2026). Skipped on first load, which is already
  // at the top.
  const shownStep = useRef(currentStep)
  useEffect(() => {
    if (shownStep.current === currentStep) return
    shownStep.current = currentStep
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [currentStep])

  // Fetch pricing options when model is selected. Pre-built and
  // contact-only models have no extras to choose, and no price-list entry
  // to fetch, so asking for them only put an error on screen.
  useEffect(() => {
    if (selectedModel?.availability === 'configurable') {
      fetchPricingOptions(selectedModel.slug)
    } else if (selectedModel) {
      setAvailableOptions([])
    }
  }, [selectedModel])

  const fetchPricingOptions = async (modelSlug: string) => {
    setLoading(true)
    setError(null)
    
    try {
      // Fetch configuration from pricing.json via the config API
      const response = await fetch(`/api/config/${modelSlug}`)
      if (!response.ok) {
        throw new Error('Failed to fetch pricing options')
      }
      
      const data: any = await response.json()

      // Transform options to match the expected format
      const transformedOptions = data.options?.map((opt: any) => ({
        id: opt.id,
        name: opt.name,
        price: opt.pricePerUnitPence / 100, // Convert pence to pounds
        category: opt.category || 'general',
        type: opt.type,
        maxQty: opt.maxQty,
        unit: opt.unit,
        dependencies: opt.dependencies || [],
        // Standard on this model, shown as included
        is_default: opt.included === true
      })) || []
      
      setAvailableOptions(transformedOptions)
    } catch (err) {
      console.error('Error fetching pricing options:', err)
      setError('Failed to load pricing options. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleNextStep = () => {
    // Validate current step before proceeding
    if (currentStep === 1) {
      // Validate customer info
      const store = useConfiguratorStore.getState()
      if (!store.customerName || !store.customerEmail || !store.customerPhone) {
        setError('Please fill in all required customer information')
        return
      }
    } else if (currentStep === 2) {
      // Validate vehicle selection
      if (!selectedModel) {
        setError('Please select a model')
        return
      }
      
      // Configurable models need a chassis choice
      if (selectedModel.availability === 'configurable') {
        if (!useConfiguratorStore.getState().chassisChoice) {
          setError('Please choose a chassis option. "I don\'t know yet" is fine.')
          return
        }
      }
    }
    
    setError(null)
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmitConfiguration = async () => {
    setIsSubmitting(true)
    setError(null)
    
    try {
      const configuration = getConfiguration()
      if (!configuration) {
        throw new Error('No configuration to submit')
      }
      // Builds saved to compare go with it, less any the same as this one
      const store = useConfiguratorStore.getState()
      const current = JSON.stringify(store.getBuildSnapshot())
      const otherBuilds = store.savedBuilds.map(b => b.build).filter(b => JSON.stringify(b) !== current)

      // Submit configuration via contact API
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: configuration.customerName,
          email: configuration.customerEmail,
          phone: configuration.customerPhone,
          message: `Configurator submission for ${configuration.model_name || 'horsebox'}${
            otherBuilds.length ? `, with ${otherBuilds.length} other build${otherBuilds.length > 1 ? 's' : ''} to compare` : ''
          }. Total: ${configuration.total_inc_vat ? formatPrice(configuration.total_inc_vat, region) : 'TBC'}`,
          source: 'configurator',
          configuration: configuration,
          otherBuilds,
        })
      })

      if (!response.ok) {
        throw new Error('Failed to submit configuration')
      }

      // Navigate to success page
      router.push(`/configurator/success?id=${Date.now()}`)
    } catch (err) {
      console.error('Error submitting configuration:', err)
      setError('Failed to submit your configuration. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return 'Customer Information'
      case 2:
        return 'Vehicle & Chassis'
      case 3:
        return 'Deposit'
      case 4:
        return 'Options & Packages'
      case 5:
        return 'Review & Submit'
      default:
        return 'Configure Your Horsebox'
    }
  }

  const getStepDescription = () => {
    switch (currentStep) {
      case 1:
        return 'Enter your contact details'
      case 2:
        return 'Choose your range, tonnage, and specific model'
      case 3:
        return selectedModel?.availability === 'configurable' 
          ? `Set your deposit amount (default ${formatPrice(5000, region)})`
          : 'Deposit information (for reference only)'
      case 4:
        if (!selectedModel) return 'Choose additional options and customisations'
        if (selectedModel.availability === 'pre-built') return 'Limited customisation options available'
        if (selectedModel.availability === 'contact-only') return 'Options determined during consultation'
        return selectedModel.pioneer_package_eligible 
          ? 'Add Pioneer Package and additional options'
          : 'Choose additional options and customisations'
      case 5:
        return selectedModel?.availability === 'configurable'
          ? 'Review your configuration and payment schedule'
          : 'Review your selection and submit inquiry'
      default:
        return ''
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        const store = useConfiguratorStore.getState()
        return store.customerName && store.customerEmail && store.customerPhone
      case 2:
        if (!selectedModel) return false
        // For configurable models, require a chassis choice
        if (selectedModel.availability === 'configurable') {
          return useConfiguratorStore.getState().chassisChoice !== null
        }
        // For non-configurable models, just need model selection
        return true
      case 3:
        // For configurable models, require deposit
        if (selectedModel?.availability === 'configurable') {
          return useConfiguratorStore.getState().deposit > 0
        }
        return true
      case 4:
        return true // Options are optional
      case 5:
        return !isSubmitting
      default:
        return false
    }
  }

  if (!mounted) {
    return (
      <main className="min-h-screen bg-paper">
        <div className="max-w-4xl mx-auto px-4 py-24 text-center">
          <h1 className="font-display text-3xl text-ink">Build and price your horsebox</h1>
          <p className="mt-4 text-slate-600">Loading the configurator…</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-paper">
      {/* Progress Bar */}
      <div className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">{getStepTitle()}</h1>
              <p className="text-sm text-slate-600 mt-1">{getStepDescription()}</p>
            </div>
            <div className="flex flex-col items-end gap-1 text-right">
              <span className="text-sm text-slate-600">Step {currentStep} of 5</span>
              {showRunningTotal && (
                <span className="text-sm text-slate-600" aria-live="polite">
                  {runningTotalLabel}:{' '}
                  <span className="font-semibold text-slate-900">{formatPrice(totalExVat, region)}</span>
                </span>
              )}
            </div>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div 
              className="bg-blue-700 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 5) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2">
            <Info className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div className="flex-1 flex items-start justify-between gap-3">
              <span>{error}</span>
              <button
                onClick={() => {
                  setError(null)
                  if (selectedModel) {
                    fetchPricingOptions(selectedModel.slug)
                  }
                }}
                className="shrink-0 text-sm font-medium text-red-700 hover:text-red-900 underline underline-offset-2 transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Step 1: Customer Information */}
        {currentStep === 1 && <CustomerInfoStep />}

        {/* Step 2: Vehicle & Chassis */}
        {currentStep === 2 && <VehicleChassisStep />}

        {/* Step 3: Deposit */}
        {currentStep === 3 && <DepositStep />}

        {/* Step 4: Options */}
        {currentStep === 4 && <OptionsStep />}

        {/* Step 5: Review & Submit */}
        {currentStep === 5 && <ReviewStep onSubmit={handleSubmitConfiguration} isSubmitting={isSubmitting} />}

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center mt-12 pt-8 border-t border-slate-200">
          <button
            onClick={handlePreviousStep}
            disabled={currentStep === 1}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              currentStep === 1
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
            Previous
          </button>

          <div className="flex items-center gap-4">
            {currentStep === 4 && (
              <button
                onClick={() => resetConfiguration()}
                className="px-6 py-3 text-slate-600 hover:text-slate-900 font-medium transition-colors"
              >
                Reset Configuration
              </button>
            )}
            
            {currentStep < 5 ? (
              <button
                onClick={handleNextStep}
                disabled={!canProceed()}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                  !canProceed()
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-blue-700 text-white hover:bg-blue-800'
                }`}
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmitConfiguration}
                disabled={isSubmitting}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                  isSubmitting
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-blue-700 text-white hover:bg-blue-800'
                }`}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Configuration'}
                <Send className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}