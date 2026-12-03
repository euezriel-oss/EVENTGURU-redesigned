import React from 'react'
import { CheckCircle2, Clock, Calendar, ShieldCheck, Sparkles, Flag } from 'lucide-react'

interface StatusTimelineProps {
  status: string
  timelineJson?: string
}

export function StatusTimeline({ status, timelineJson }: StatusTimelineProps) {
  let timeline: Record<string, string> = {}
  try {
    if (timelineJson) {
      timeline = JSON.parse(timelineJson)
    }
  } catch {
    timeline = {}
  }

  const steps = [
    { key: 'requestSent', label: 'Request Sent', icon: Clock, desc: 'Booking submitted for review' },
    { key: 'approved', label: 'Approved', icon: ShieldCheck, desc: 'Reviewed & accepted by Mr. E' },
    { key: 'downPaymentConfirmed', label: 'Down Payment', icon: CheckCircle2, desc: '30% deposit verified' },
    { key: 'preparation', label: 'Preparation', icon: Sparkles, desc: 'Styling & checklists active' },
    { key: 'eventDay', label: 'Event Day', icon: Calendar, desc: 'Seamless day-of execution' },
    { key: 'completed', label: 'Completed', icon: Flag, desc: 'Celebration successfully wrapped' },
  ]

  // Determine current active step index based on booking status
  let activeIndex = 0
  if (status === 'PENDING') activeIndex = 0
  else if (status === 'APPROVED') {
    if (timeline.downPaymentConfirmed) activeIndex = 2
    else activeIndex = 1
  } else if (status === 'COMPLETED') {
    activeIndex = 5
  } else if (status === 'REJECTED' || status === 'CANCELLED') {
    activeIndex = -1
  }

  if (activeIndex === -1) {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-center">
        <p className="text-sm font-semibold text-brand-red">
          This booking was {status.toLowerCase()}.
        </p>
      </div>
    )
  }

  return (
    <div className="py-6">
      <h3 className="font-serif text-lg font-semibold text-ink mb-6">
        Booking Status Timeline
      </h3>
      <div className="relative">
        {/* Connecting Line */}
        <div className="hidden md:block absolute top-5 left-8 right-8 h-0.5 bg-gray-200 z-0" />

        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 relative z-10">
          {steps.map((step, idx) => {
            const isCompleted = idx <= activeIndex
            const isCurrent = idx === activeIndex
            const Icon = step.icon

            return (
              <div key={step.key} className="flex md:flex-col items-start md:items-center space-x-3 md:space-x-0 md:space-y-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-[background-color,border-color,color,box-shadow] duration-fast ${
                    isCompleted
                      ? 'bg-teal text-white shadow-soft'
                      : 'bg-white border-2 border-gray-200 text-ink-secondary'
                  } ${isCurrent ? 'ring-4 ring-teal/30' : ''}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="md:text-center">
                  <p className={`text-sm font-semibold ${isCompleted ? 'text-ink' : 'text-ink-secondary'}`}>
                    {step.label}
                  </p>
                  <p className="text-xs text-ink-secondary mt-0.5 md:max-w-[120px] md:mx-auto">
                    {step.desc}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
