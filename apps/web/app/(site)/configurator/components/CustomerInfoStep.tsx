'use client'

import { useConfiguratorStore } from '@/lib/configurator/store'
import { Mail, Phone, User } from 'lucide-react'

export default function CustomerInfoStep() {
  const {
    customerName,
    customerEmail,
    customerPhone,
    setCustomerInfo
  } = useConfiguratorStore()

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <h2 className="text-xl font-semibold text-slate-900 mb-6">Customer Information</h2>

        <div className="space-y-6">
          {/* Name Field */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
              Full Name *
            </label>
            <div className="relative">
              <input
                type="text"
                id="name"
                value={customerName}
                onChange={(e) => setCustomerInfo({ name: e.target.value })}
                placeholder="Enter your full name"
                className="w-full px-4 py-3 pl-12 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                required
              />
              <User className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
            </div>
          </div>

          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
              Email Address *
            </label>
            <div className="relative">
              <input
                type="email"
                id="email"
                value={customerEmail}
                onChange={(e) => setCustomerInfo({ email: e.target.value })}
                placeholder="your.email@example.com"
                className="w-full px-4 py-3 pl-12 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                required
              />
              <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
            </div>
          </div>

          {/* Phone Field */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-2">
              Phone Number *
            </label>
            <div className="relative">
              <input
                type="tel"
                id="phone"
                value={customerPhone}
                onChange={(e) => setCustomerInfo({ phone: e.target.value })}
                placeholder="+44 7XXX XXXXXX"
                className="w-full px-4 py-3 pl-12 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                required
              />
              <Phone className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>Note:</strong> We use your details to send you a copy of your quote and to contact you about it.
          </p>
        </div>
      </div>
    </div>
  )
}
