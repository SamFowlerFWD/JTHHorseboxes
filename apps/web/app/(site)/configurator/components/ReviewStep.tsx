'use client'

import Link from 'next/link'
import { useConfiguratorStore } from '@/lib/configurator/store'
import CompareBuilds from './CompareBuilds'
import { useRegionPricing } from '@/lib/configurator/hooks'
import { formatPrice } from '@/lib/configurator/calculations'
import { findChassisChoice } from '@/lib/configurator/types'
import { offersZWall, LAYOUT_LABELS } from '@/lib/configurator/layout'
import { Check, Calendar, CreditCard, Package, Truck, User, Mail, Phone } from 'lucide-react'

interface ReviewStepProps {
  onSubmit: () => void
  isSubmitting: boolean
}

export default function ReviewStep({ onSubmit, isSubmitting }: ReviewStepProps) {
  const {
    customerName,
    customerEmail,
    customerPhone,
    selectedModel,
    basePrice,
    chassisChoice,
    chassisCost,
    deposit,
    color,
    pioneerPackage,
    pioneerHorseArea,
    selectedOptions,
    availableOptions,
    zWall,
    optionsTotal,
    buildSubtotal,
    totalExVat,
    vatAmount,
    totalIncVat,
    paymentSchedule,
    savedBuilds
  } = useConfiguratorStore()

  const { region, config: regionConfig } = useRegionPricing()
  const fp = (price: number) => formatPrice(price, region)

  // "Not sure yet" and "brand new" have no guide figure, so the totals
  // leave the chassis out and say so. A customer supplying their own
  // chassis has nothing to add, so their totals are the whole price.
  const chassis = findChassisChoice(chassisChoice)
  const chassisPriced = !!chassis && chassis.guidePrice !== null
  const chassisOwn = chassis?.id === 'own'
  const totalsComplete = chassisPriced || chassisOwn
  const chassisText = chassisPriced
    ? `${fp(chassisCost)} (guide)`
    : chassisOwn
      ? 'None, you are supplying it'
      : 'To be confirmed'
  const included = availableOptions.filter(o => o.is_default)
  const configurable = selectedModel?.availability === 'configurable'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Customer Information */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-slate-600" />
          Customer Information
        </h2>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-600">Name:</span>
            <p className="font-medium text-slate-900">{customerName}</p>
          </div>
          <div>
            <span className="text-slate-600">Email:</span>
            <p className="font-medium text-slate-900">{customerEmail}</p>
          </div>
          <div>
            <span className="text-slate-600">Phone:</span>
            <p className="font-medium text-slate-900">{customerPhone}</p>
          </div>
        </div>
      </div>

      {/* Vehicle Configuration */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Truck className="w-5 h-5 text-slate-600" />
          Vehicle Configuration
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <span className="text-slate-600">Model:</span>
            <span className="font-medium text-slate-900">{selectedModel?.name}</span>
          </div>
          {offersZWall(selectedModel?.slug) && (
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <span className="text-slate-600">Layout:</span>
              <span className="font-medium text-slate-900">{zWall ? LAYOUT_LABELS.zWall : LAYOUT_LABELS.standard}</span>
            </div>
          )}
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <span className="text-slate-600">Body build (ex VAT):</span>
            <span className="font-medium text-slate-900">{fp(basePrice)}</span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <span className="text-slate-600">Chassis:</span>
            <span className="font-medium text-slate-900 text-right">
              {chassis?.summary ?? 'Not chosen'}
              <span className="block text-sm font-normal text-slate-600">{chassisText}</span>
            </span>
          </div>
          {color && (
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <span className="text-slate-600">Colour:</span>
              <span className="font-medium text-slate-900">{color}</span>
            </div>
          )}
        </div>
      </div>

      {/* Options Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-slate-600" />
          Extras you added
        </h2>
        <div className="space-y-2">
          {pioneerPackage && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-medium text-blue-950">Pioneer Package</span>
                  {pioneerHorseArea && (
                    <span className="ml-2 text-sm text-blue-800">
                      ({pioneerHorseArea === '3ft' ? '3ft Full Extension' : '1ft Half Wall'})
                    </span>
                  )}
                </div>
                <span className="font-medium text-blue-950">{fp(10800)}</span>
              </div>
            </div>
          )}
          
          {selectedOptions.filter(o => o.quantity > 0).map((option) => (
            <div key={option.id} className="flex justify-between items-center py-2">
              <div>
                <span className="text-slate-700">{option.name}</span>
                {option.quantity > 1 && (
                  <span className="ml-2 text-sm text-slate-500">
                    {option.id === 'rear-chassis-extension' ? `${option.quantity} ft` : `x${option.quantity}`}
                  </span>
                )}
              </div>
              <span className="text-slate-900">
                +{fp(option.price * option.quantity)}
              </span>
            </div>
          ))}

          {!pioneerPackage && !selectedOptions.some(o => o.quantity > 0) && (
            <p className="text-slate-500 italic">No extras added</p>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200">
          <div className="flex justify-between items-center">
            <span className="font-medium text-slate-700">Extras total (ex VAT):</span>
            <span className="font-semibold text-slate-900">+{fp(optionsTotal)}</span>
          </div>
        </div>
      </div>

      {/* Standard on this model: in the body build price, never charged */}
      {configurable && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-2 flex items-center gap-2">
            <Check className="w-5 h-5 text-slate-600" />
            Included as standard
          </h2>
          <p className="text-sm text-slate-600 mb-3">
            These are already in the {selectedModel?.name}&apos;s body build price.
          </p>
          {included.length > 0 && (
            <ul className="space-y-1 mb-3">
              {included.map(option => (
                <li key={option.id} className="flex justify-between text-slate-700">
                  <span>{option.name}</span>
                  <span className="text-slate-900">Included</span>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={`/models/${selectedModel?.slug}`}
            target="_blank"
            className="text-sm font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900"
          >
            See everything fitted as standard on the {selectedModel?.name}
          </Link>
        </div>
      )}

      {/* Pricing Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-slate-600" />
          Pricing Summary
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-slate-600">Body build (ex VAT):</span>
            <span className="text-slate-900">{fp(basePrice)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">Extras (ex VAT):</span>
            <span className="text-slate-900">+{fp(optionsTotal)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">Build total (ex VAT):</span>
            <span className="text-slate-900">{fp(buildSubtotal)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">Chassis (ex VAT):</span>
            <span className="text-slate-900">{chassisText}</span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-slate-200">
            <span className="text-slate-600">
              {totalsComplete ? 'Total (ex VAT):' : 'Total before the chassis (ex VAT):'}
            </span>
            <span className="font-medium text-slate-900">{fp(totalExVat)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">VAT ({regionConfig.vatRate * 100}%):</span>
            <span className="text-slate-900">{fp(vatAmount)}</span>
          </div>
          <div className="flex justify-between items-center pt-3 border-t border-slate-200">
            <span className="text-lg font-semibold text-slate-900">
              {totalsComplete ? 'Total (inc VAT):' : 'Total before the chassis (inc VAT):'}
            </span>
            <span className="text-2xl font-bold text-blue-700">{fp(totalIncVat)}</span>
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          All prices are ex VAT, with VAT added at the end. These figures are a guide, not a
          formal quote{chassisPriced ? ', and the chassis figure is a rough guide only' : ''}.
        </p>
      </div>

      {/* Payment Schedule */}
      <div className="bg-paper rounded-xl shadow-sm border border-blue-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-700" />
          Payment Schedule
        </h2>
        
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg">
            <p className="text-sm text-slate-600 mb-1">Deposit</p>
            <p className="text-xl font-bold text-slate-900">{fp(paymentSchedule.deposit)}</p>
            <p className="text-xs text-slate-500 mt-1">Due on order</p>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <p className="text-sm text-slate-600 mb-1">1st Payment</p>
            <p className="text-xl font-bold text-slate-900">{fp(paymentSchedule.firstPayment)}</p>
            <p className="text-xs text-slate-500 mt-1">{chassisPriced ? 'Includes chassis' : chassisOwn ? 'On order' : 'Plus the chassis'}</p>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <p className="text-sm text-slate-600 mb-1">2nd Payment</p>
            <p className="text-xl font-bold text-slate-900">{fp(paymentSchedule.secondPayment)}</p>
            <p className="text-xs text-slate-500 mt-1">Build start</p>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <p className="text-sm text-slate-600 mb-1">Final Payment</p>
            <p className="text-xl font-bold text-slate-900">{fp(paymentSchedule.finalPayment)}</p>
            <p className="text-xs text-slate-500 mt-1">On completion</p>
          </div>
        </div>
        
        <div className="bg-white/50 p-4 rounded-lg">
          <h4 className="text-sm font-semibold text-slate-700 mb-2">Payment Breakdown:</h4>
          <ul className="text-sm text-slate-600 space-y-1">
            <li>• Chassis with VAT: {chassisPriced ? fp(paymentSchedule.chassisWithVat) : chassisOwn ? 'none, you are supplying it' : 'to be confirmed'}</li>
            <li>• Build with VAT: {fp(paymentSchedule.buildWithVat)}</li>
            <li>• Balance after deposit: {fp(paymentSchedule.buildBalanceMinusDeposit)}</li>
            <li>• Balance split into 3 equal payments</li>
          </ul>
        </div>
      </div>

      {/* Save this build and price another, to compare */}
      {configurable && <CompareBuilds />}

      {/* Confirmation */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-3">
          <Check className="w-6 h-6 text-blue-700 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-blue-950 mb-2">Ready to Submit</h3>
            <p className="text-sm text-blue-900 mb-4">
              Please check the details above. When you submit, we will email you a copy
              {savedBuilds.length > 0 ? `, with the ${savedBuilds.length} saved build${savedBuilds.length > 1 ? 's' : ''}` : ''},
              and our sales team will be in touch to go through it with you.
            </p>
            <button
              onClick={onSubmit}
              disabled={isSubmitting}
              className={`w-full md:w-auto px-8 py-3 rounded-lg font-medium transition-all ${
                isSubmitting
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-700 text-white hover:bg-blue-800'
              }`}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Configuration'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}