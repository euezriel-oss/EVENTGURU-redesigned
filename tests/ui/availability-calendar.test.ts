import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('availability calendar status precedence', () => {
  it('uses approved-event styling before pending-request styling', () => {
    const source = readFileSync(resolve(process.cwd(), 'components/AvailabilityCalendar.tsx'), 'utf8')
    const classExpression = source.split('\n').find((line) => line.includes('className={`relative flex min-h-14'))
    expect(classExpression).toBeDefined()
    const bookedStyle = classExpression!.indexOf("booked ? 'border-coral")
    const pendingStyle = classExpression!.indexOf("ownStatus === 'PENDING' ? 'border-amber")
    expect(bookedStyle).toBeGreaterThanOrEqual(0)
    expect(pendingStyle).toBeGreaterThanOrEqual(0)
    expect(bookedStyle).toBeLessThan(pendingStyle)
  })
})
