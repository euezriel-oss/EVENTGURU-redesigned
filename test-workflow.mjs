import fs from 'fs'
import os from 'os'
import path from 'path'
import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()
const base = 'http://localhost:3100'
const stateFile = path.join(os.tmpdir(), 'eventguru-smoke-state.json')
const state = JSON.parse(fs.readFileSync(stateFile, 'utf8'))
const results = []
const ids = {}
const persist = () => fs.writeFileSync(stateFile, JSON.stringify({ ...state, ...ids }))
const check = (name, condition, detail = '') => {
  results.push({ name, pass: Boolean(condition) })
  console.log(`${condition ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
}

const request = async (route, options = {}) => {
  const response = await fetch(base + route, { redirect: 'manual', ...options })
  const text = await response.text()
  let data = null
  try { data = JSON.parse(text) } catch {}
  return { response, text, data, headers: response.headers }
}

const login = async (email, password) => {
  const result = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  return (result.headers.get('set-cookie') || '').split(';')[0]
}

async function run() {
  const badLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: state.adminEmail, password: 'definitely-wrong' }),
  })
  check('Invalid admin password rejected', badLogin.response.status === 401, `HTTP ${badLogin.response.status}`)

  const adminCookie = await login(state.adminEmail, state.adminPassword)
  check('Admin login', adminCookie.startsWith('eventguru_session='), 'session cookie received')
  const adminMe = await request('/api/auth/me', { headers: { cookie: adminCookie } })
  check('Admin session role', adminMe.data?.user?.role === 'MASTER_ADMIN', `HTTP ${adminMe.response.status}`)

  const ownerPage = await request('/owner/dashboard', { headers: { cookie: adminCookie } })
  check('Admin opens owner dashboard', ownerPage.response.status === 200 && ownerPage.text.includes('<html'), `HTTP ${ownerPage.response.status}`)
  const adminClientRedirect = await request('/client/dashboard', { headers: { cookie: adminCookie } })
  check('Admin redirected from client area', [302, 307].includes(adminClientRedirect.response.status) && (adminClientRedirect.headers.get('location') || '').includes('/owner/dashboard'), `HTTP ${adminClientRedirect.response.status}`)

  for (const route of ['/api/owner/dashboard', '/api/owner/inventory', '/api/owner/preparation', '/api/reports?type=bookings']) {
    const result = await request(route, { headers: { cookie: adminCookie } })
    check(`Admin API ${route}`, result.response.status === 200, `HTTP ${result.response.status}`)
  }

  const invalidPackage = await request('/api/packages', {
    method: 'POST', headers: { 'content-type': 'application/json', cookie: adminCookie },
    body: JSON.stringify({ name: '', eventType: 'INVALID', inclusions: [] }),
  })
  check('Invalid package rejected', invalidPackage.response.status === 400, `HTTP ${invalidPackage.response.status}`)

  const suffix = String(Date.now()).slice(-6)
  const packageCreate = await request('/api/packages', {
    method: 'POST', headers: { 'content-type': 'application/json', cookie: adminCookie },
    body: JSON.stringify({ name: `Smoke Package ${suffix}`, eventType: 'CHURCH', basePrice: 25000, baseGuestCount: 80, inclusions: JSON.stringify(['Test flowers', 'Test setup']), isPlaceholder: false }),
  })
  check('Package created', packageCreate.response.status === 201 && packageCreate.data?.package?.id, `HTTP ${packageCreate.response.status}`)
  ids.packageId = packageCreate.data?.package?.id
  persist()

  const addOnCreate = await request('/api/add-ons', {
    method: 'POST', headers: { 'content-type': 'application/json', cookie: adminCookie },
    body: JSON.stringify({ name: `Smoke Add-on ${suffix}`, price: 1500, unit: 'per event' }),
  })
  check('Add-on created', addOnCreate.response.status === 201 && addOnCreate.data?.addOn?.id, `HTTP ${addOnCreate.response.status}`)
  ids.addOnId = addOnCreate.data?.addOn?.id
  persist()

  const negativeAddOn = await request('/api/add-ons', {
    method: 'POST', headers: { 'content-type': 'application/json', cookie: adminCookie },
    body: JSON.stringify({ name: 'Negative price test', price: -1, unit: 'per event' }),
  })
  check('Negative add-on price rejected', negativeAddOn.response.status === 400, `HTTP ${negativeAddOn.response.status}`)

  const settingsResult = await request('/api/settings/public')
  const showPrices = settingsResult.data?.values?.showPackagePrices
  const expectedPackagePrice = showPrices ? 25000 : null
  const expectedAddOnPrice = showPrices ? 1500 : null
  const publicPackages = await request('/api/packages')
  const publicPackage = (publicPackages.data?.packages || []).find((item) => item.id === ids.packageId)
  check('Public catalog contains package with correct price visibility', Boolean(publicPackage) && publicPackage.basePrice === expectedPackagePrice, `HTTP ${publicPackages.response.status}`)
  const publicAddOns = await request('/api/add-ons')
  const publicAddOn = (publicAddOns.data?.addOns || []).find((item) => item.id === ids.addOnId)
  check('Public catalog contains add-on with correct price visibility', Boolean(publicAddOn) && publicAddOn.price === expectedAddOnPrice, `HTTP ${publicAddOns.response.status}`)

  const clientCookie = await login(state.email, state.password)
  check('Test client login', clientCookie.startsWith('eventguru_session='), 'session cookie received')

  let eventDate = null
  for (let monthIndex = 1; monthIndex <= 12 && !eventDate; monthIndex++) {
    const month = `2032-${String(monthIndex).padStart(2, '0')}`
    const availability = await request(`/api/availability?month=${month}`)
    if (availability.response.status !== 200) continue
    const unavailable = new Set(availability.data?.unavailableDates || [])
    const blocked = new Set((availability.data?.blockedDates || []).map((item) => item.date))
    for (let day = 10; day <= 25; day++) {
      const candidate = `${month}-${String(day).padStart(2, '0')}`
      if (!unavailable.has(candidate) && !blocked.has(candidate)) { eventDate = candidate; break }
    }
  }
  if (!eventDate) throw new Error('No available test date found')

  const unauthorizedApprove = await request(`/api/bookings/any-id/approve`, { method: 'POST', headers: { cookie: clientCookie } })
  check('Client blocked from approval API', [401, 403].includes(unauthorizedApprove.response.status), `HTTP ${unauthorizedApprove.response.status}`)

  const bookingCreate = await request('/api/bookings', {
    method: 'POST', headers: { 'content-type': 'application/json', cookie: clientCookie },
    body: JSON.stringify({
      type: 'PACKAGE', packageId: ids.packageId, eventType: 'CHURCH', eventDate, venue: 'Smoke Test Venue',
      expectedGuestCount: 60, preferredTheme: 'Smoke Theme', budget: 12000, notes: 'Automated smoke test',
      agreementAccepted: true, selectedAddOns: JSON.stringify([{ addOnId: ids.addOnId, quantity: 2 }]),
    }),
  })
  check('Booking created', bookingCreate.response.status === 201 && bookingCreate.data?.booking?.id, `HTTP ${bookingCreate.response.status}`)
  ids.bookingId = bookingCreate.data?.booking?.id
  persist()

  const approval = await request(`/api/bookings/${ids.bookingId}/approve`, { method: 'POST', headers: { cookie: adminCookie } })
  check('Admin approves booking', approval.response.status === 200 && approval.data?.booking?.status === 'APPROVED', `HTTP ${approval.response.status}`)

  const duplicateBooking = await request('/api/bookings', {
    method: 'POST', headers: { 'content-type': 'application/json', cookie: clientCookie },
    body: JSON.stringify({
      type: 'PACKAGE', packageId: ids.packageId, eventType: 'CIVIL', eventDate, venue: 'Second Venue',
      expectedGuestCount: 30, agreementAccepted: true,
    }),
  })
  check('Duplicate approved-date booking rejected', duplicateBooking.response.status === 409, `HTTP ${duplicateBooking.response.status}`)

  const beforeQuotePayment = await request('/api/payments', {
    method: 'POST', headers: { cookie: clientCookie },
    body: new URLSearchParams({ bookingId: ids.bookingId, amount: '3000', method: 'CASH_ON_VISIT', referenceNumber: `SMOKE-${suffix}` }),
  })
  check('Payment before quote rejected', beforeQuotePayment.response.status === 400, `HTTP ${beforeQuotePayment.response.status}`)

  const quoteUpdate = await request(`/api/bookings/${ids.bookingId}`, {
    method: 'PATCH', headers: { 'content-type': 'application/json', cookie: adminCookie },
    body: JSON.stringify({ totalPrice: 10000, downPaymentAmount: 3000 }),
  })
  check('Admin sets quote', quoteUpdate.response.status === 200 && quoteUpdate.data?.booking?.totalPrice === 10000, `HTTP ${quoteUpdate.response.status}`)

  const bookingDetail = await request(`/api/bookings/${ids.bookingId}`, { headers: { cookie: clientCookie } })
  const detail = bookingDetail.data?.booking
  check('Client booking detail scoped and price-hidden', bookingDetail.response.status === 200 && detail?.totalPrice === 10000 && detail?.package?.basePrice === expectedPackagePrice, `HTTP ${bookingDetail.response.status}`)

  const noProofPayment = await request('/api/payments', {
    method: 'POST', headers: { cookie: clientCookie },
    body: new URLSearchParams({ bookingId: ids.bookingId, amount: '3000', method: 'GCASH', referenceNumber: `SMOKE-NOPROOF-${suffix}` }),
  })
  check('GCash payment without proof rejected', noProofPayment.response.status === 400, `HTTP ${noProofPayment.response.status}`)

  const paymentForm = new FormData()
  paymentForm.set('bookingId', ids.bookingId)
  paymentForm.set('amount', '3000')
  paymentForm.set('method', 'GCASH')
  paymentForm.set('referenceNumber', `SMOKE-UI-${suffix}`)
  const proofBytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64')
  paymentForm.set('proofImage', new Blob([proofBytes], { type: 'image/png' }), 'smoke-proof.png')
  const uiStylePayment = await request('/api/payments', {
    method: 'POST', headers: { cookie: clientCookie }, body: paymentForm,
  })
  check('Payment page multipart request with proof accepted', uiStylePayment.response.status === 201 && uiStylePayment.data?.payment?.id, `HTTP ${uiStylePayment.response.status}`)
  ids.paymentId = uiStylePayment.data?.payment?.id
  ids.proofImageUrl = uiStylePayment.data?.payment?.proofImageUrl
  persist()

  const overpayment = await request('/api/payments', {
    method: 'POST', headers: { cookie: clientCookie },
    body: new URLSearchParams({ bookingId: ids.bookingId, amount: '8000', method: 'CASH_ON_VISIT', referenceNumber: `SMOKE-OVER-${suffix}` }),
  })
  check('Overpayment rejected', overpayment.response.status === 400, `HTTP ${overpayment.response.status}`)

  const confirm = await request(`/api/payments/${ids.paymentId}/confirm`, { method: 'POST', headers: { cookie: adminCookie } })
  check('Admin confirms payment and issues receipt', confirm.response.status === 200 && confirm.data?.receipt?.receiptNumber && confirm.data?.remainingBalance === 7000, `HTTP ${confirm.response.status}`)

  const paidBooking = await request(`/api/bookings/${ids.bookingId}`, { headers: { cookie: clientCookie } })
  check('Booking balance updated', paidBooking.data?.booking?.amountPaid === 3000 && paidBooking.data?.booking?.remainingBalance === 7000, `amountPaid=${paidBooking.data?.booking?.amountPaid}, balance=${paidBooking.data?.booking?.remainingBalance}`)

  const receipts = await request('/api/receipts', { headers: { cookie: clientCookie } })
  const receipt = (receipts.data?.receipts || []).find((item) => item.paymentId === ids.paymentId)
  check('Client sees own receipt', Boolean(receipt) && receipt.amount === 3000 && receipt.booking?.id === ids.bookingId, `HTTP ${receipts.response.status}`)

  const adminReceiptsPage = await request('/owner/receipts', { headers: { cookie: adminCookie } })
  check('Admin opens receipts page', adminReceiptsPage.response.status === 200, `HTTP ${adminReceiptsPage.response.status}`)

  const failed = results.filter((result) => !result.pass)
  console.log(`SUMMARY ${results.length - failed.length}/${results.length} passed`)
  if (failed.length) process.exitCode = 1
}

run().catch((error) => {
  console.error('WORKFLOW_TEST_ERROR', error)
  process.exitCode = 1
}).finally(() => prisma.$disconnect())