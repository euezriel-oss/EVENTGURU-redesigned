import { PrismaClient, EventType, BookingStatus, PaymentMethod, PaymentStatus, BookingType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Clear existing data
  await prisma.bookingExpense.deleteMany()
  await prisma.preparationTask.deleteMany()
  await prisma.bookingChangeLog.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.bookingAddOn.deleteMany()
  await prisma.payment.deleteMany()
  await prisma.booking.deleteMany()
  await prisma.user.deleteMany()
  await prisma.addOn.deleteMany()
  await prisma.eventPackage.deleteMany()
  await prisma.inventoryItem.deleteMany()
  await prisma.setting.deleteMany()

  // Create Owner account
  const ownerPassword = process.env.OWNER_TEMP_PASSWORD || 'EventGuru2024!'
  const ownerHash = await bcrypt.hash(ownerPassword, 10)

  const owner = await prisma.user.create({
    data: {
      email: 'e.eventguru@gmail.com',
      phone: '0977 186 2707',
      passwordHash: ownerHash,
      role: 'MASTER_ADMIN',
      firstName: 'Edson',
      lastName: 'Azuelo',
      isActive: true,
      mustChangePassword: true,
    },
  })
  console.log('✅ Owner account created:', owner.email)

  // Create Settings first
  await prisma.setting.createMany({
    data: [
      { key: 'MAX_EVENTS_PER_DAY', value: '2' },
      { key: 'SHOW_PACKAGE_PRICES', value: 'false' },
      { key: 'DOWN_PAYMENT_PERCENTAGE', value: '30' },
    ],
  })
  console.log('✅ Created settings (MAX_EVENTS_PER_DAY = 2, SHOW_PACKAGE_PRICES = false)')

  // Create Event Packages (Prices hidden by default)
  const packages: {
    name: string
    eventType: EventType
    basePrice: number | null
    baseGuestCount: number
    inclusions: string
    isPlaceholder: boolean
  }[] = [
    {
      name: 'Blooms',
      eventType: EventType.CIVIL,
      basePrice: null,
      baseGuestCount: 100,
      inclusions: JSON.stringify([
        '[PLACEHOLDER] Simple floral arrangement',
        '[PLACEHOLDER] Basic venue setup',
        '[PLACEHOLDER] Standard catering for 100 guests',
      ]),
      isPlaceholder: true,
    },
    {
      name: 'Sparkle',
      eventType: EventType.CHURCH,
      basePrice: null,
      baseGuestCount: 100,
      inclusions: JSON.stringify([
        '[PLACEHOLDER] Church floral décor',
        '[PLACEHOLDER] Elegant staging',
        '[PLACEHOLDER] Catering for 100 guests',
        '[PLACEHOLDER] Photography service',
      ]),
      isPlaceholder: true,
    },
    {
      name: 'Radiance',
      eventType: EventType.CHURCH,
      basePrice: null,
      baseGuestCount: 100,
      inclusions: JSON.stringify([
        '[PLACEHOLDER] Premium church floral design',
        '[PLACEHOLDER] Full staging and lighting',
        '[PLACEHOLDER] Catering for 100 guests',
        '[PLACEHOLDER] Professional photography & videography',
        '[PLACEHOLDER] Coordination team',
      ]),
      isPlaceholder: true,
    },
    {
      name: 'Brilliance',
      eventType: EventType.CHURCH,
      basePrice: null,
      baseGuestCount: 100,
      inclusions: JSON.stringify([
        'Church floral decors aisles, arch, bridal candles, flower offertory',
        'Buffet/hotel 100 pax',
        'Premium receptions with personalized backdrop, thematic couch, arch, red carpet, ceiling treatments, lighting, moving heads, smoke machine',
        'Three-layer cake',
        '40 invitations',
        'Royale dining for 18',
        'Perfume bar 100 bottles',
        'Bridal car, driver, flowers',
        'Gown/suit entourage 14',
        'Flowers 28 sets',
        'Grooming 18 persons',
        'Photo/video SDE, photogrid photoshoot, LED wall',
        'Professional host/PA',
        'Full planning coordination - 5 coordinators',
        'Wedding doves',
        'Photo booth unlimited 2h',
        'Digital frame',
      ]),
      isPlaceholder: false,
    },
  ]

  const createdPackages = await Promise.all(
    packages.map((pkg) =>
      prisma.eventPackage.create({
        data: pkg,
      })
    )
  )
  console.log('✅ Created 4 event packages')

  // Create Add-ons (Prices hidden by default)
  const addOns = [
    { name: 'Floral Arrangement', price: null, unit: 'per event', isPlaceholder: true },
    { name: 'Professional Photographer', price: null, unit: 'per event', isPlaceholder: true },
    { name: 'Master of Ceremonies (MC)', price: null, unit: 'per event', isPlaceholder: true },
    { name: 'Sound System & DJ', price: null, unit: 'per event', isPlaceholder: true },
    { name: 'Professional Lighting', price: null, unit: 'per event', isPlaceholder: true },
    { name: 'Videography Service', price: null, unit: 'per event', isPlaceholder: true },
  ]

  const createdAddOns = await Promise.all(
    addOns.map((addon) =>
      prisma.addOn.create({
        data: addon,
      })
    )
  )
  console.log('✅ Created 6 add-ons')

  // Create sample clients
  const clientPassword = await bcrypt.hash('Client123!', 10)
  const clients = [
    {
      email: 'client1@example.com',
      phone: '+63 912 345 6789',
      firstName: 'Maria',
      lastName: 'Santos',
    },
    {
      email: 'client2@example.com',
      phone: '+63 912 345 6790',
      firstName: 'John',
      lastName: 'Reyes',
    },
    {
      email: 'client3@example.com',
      phone: '+63 912 345 6791',
      firstName: 'Anne',
      lastName: 'Garcia',
    },
  ]

  const createdClients = await Promise.all(
    clients.map((client) =>
      prisma.user.create({
        data: {
          ...client,
          passwordHash: clientPassword,
          role: 'CLIENT',
          isActive: true,
          mustChangePassword: false,
        },
      })
    )
  )
  console.log('✅ Created 3 sample clients')

  // Date helper for Asia/Manila date-only strings (yyyy-mm-dd)
  const getManilaDateString = (daysOffset: number) => {
    const d = new Date()
    d.setDate(d.getDate() + daysOffset)
    return d.toISOString().split('T')[0]
  }

  const todayStr = getManilaDateString(0)
  const tomorrowStr = getManilaDateString(1)
  const nextWeekStr = getManilaDateString(7)
  const nextMonthStr = getManilaDateString(30)

  const bookings: {
    clientId: string
    packageId: string
    type: BookingType
    eventType: string
    eventDate: string
    venue: string
    expectedGuestCount: number
    preferredTheme: string
    budget: number
    notes: string
    status: BookingStatus
    totalPrice: number | null
    amountPaid: number
    remainingBalance: number | null
    rejectionReason?: string
    statusTimeline: string
  }[] = [
    {
      clientId: createdClients[0].id,
      packageId: createdPackages[3].id,
      type: BookingType.PACKAGE,
      eventType: 'CHURCH',
      eventDate: nextMonthStr,
      venue: 'St. Augustine Church, Bacolod',
      expectedGuestCount: 100,
      preferredTheme: 'Romantic Garden',
      budget: 320000,
      notes: 'Very important event, need extra coordination',
      status: BookingStatus.APPROVED,
      totalPrice: 305000,
      amountPaid: 91500, // 30% down payment
      remainingBalance: 213500,
      statusTimeline: JSON.stringify({
        requestSent: new Date().toISOString(),
        approved: new Date().toISOString(),
      }),
    },
    {
      clientId: createdClients[1].id,
      packageId: createdPackages[2].id,
      type: BookingType.PACKAGE,
      eventType: 'CHURCH',
      eventDate: nextWeekStr,
      venue: 'San Sebastian Cathedral',
      expectedGuestCount: 80,
      preferredTheme: 'Elegant Classic',
      budget: 200000,
      notes: 'Small intimate ceremony',
      status: BookingStatus.PENDING,
      totalPrice: null, // Starts empty until master admin sets agreed total after chat
      amountPaid: 0,
      remainingBalance: null,
      statusTimeline: JSON.stringify({
        requestSent: new Date().toISOString(),
      }),
    },
    {
      clientId: createdClients[2].id,
      packageId: createdPackages[0].id,
      type: BookingType.PACKAGE,
      eventType: 'CIVIL',
      eventDate: tomorrowStr,
      venue: 'Municipal Hall Garden',
      expectedGuestCount: 60,
      preferredTheme: 'Simple & Sweet',
      budget: 110000,
      notes: 'Quick turnover - tomorrow event!',
      status: BookingStatus.APPROVED,
      totalPrice: 105000,
      amountPaid: 105000,
      remainingBalance: 0,
      statusTimeline: JSON.stringify({
        requestSent: new Date().toISOString(),
        approved: new Date().toISOString(),
        downPaymentConfirmed: new Date().toISOString(),
      }),
    },
  ]

  const createdBookings = await Promise.all(
    bookings.map((booking) =>
      prisma.booking.create({
        data: booking,
      })
    )
  )
  console.log('✅ Created sample bookings')

  // Add some booking add-ons
  await prisma.bookingAddOn.createMany({
    data: [
      {
        bookingId: createdBookings[0].id,
        addOnId: createdAddOns[1].id,
        quantity: 1,
      },
    ],
  })
  console.log('✅ Added booking add-ons')

  // Create sample payments
  const payments: {
    bookingId: string
    amount: number
    method: PaymentMethod
    referenceNumber: string
    status: PaymentStatus
  }[] = [
    {
      bookingId: createdBookings[0].id,
      amount: 91500,
      method: PaymentMethod.GCASH,
      referenceNumber: 'GC-2024-001',
      status: PaymentStatus.CONFIRMED,
    },
  ]

  await Promise.all(
    payments.map((payment) =>
      prisma.payment.create({
        data: payment,
      })
    )
  )
  console.log('✅ Created sample payments')

  console.log('✨ Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })