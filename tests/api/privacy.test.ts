import { mkdir, writeFile } from 'node:fs/promises'
import { beforeEach, describe, expect, it } from 'vitest'
import { GET as serveFile } from '@/app/api/files/[...path]/route'
import { GET as listPackages } from '@/app/api/packages/route'
import { GET as listAddOns } from '@/app/api/add-ons/route'
import { GET as listRatings, POST as submitRating } from '@/app/api/ratings/route'
import { POST as register } from '@/app/api/auth/register/route'
import { privateUploadPath } from '@/lib/uploads'
import { actAs, anonymous, createBooking, createPackage, createUser, prisma, request, resetDatabase } from '../api-helpers'

const FILE_PARAMS = (kind: string, filename: string) => ({ params: Promise.resolve({ path: [kind, filename] }) })

async function stagePrivateFixture(clientId: string) {
  const referenceName = `reference-fixture-${clientId.slice(-8)}.png`
  const chatName = `chat-fixture-${clientId.slice(-8)}.png`
  const paymentName = `payment-fixture-${clientId.slice(-8)}.png`
  for (const [kind, filename] of [['reference', referenceName], ['chat', chatName], ['payment', paymentName]] as const) {
    await mkdir(privateUploadPath(kind, filename).replace(/[\\/][^\\/]+$/, ''), { recursive: true })
    await writeFile(privateUploadPath(kind, filename), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  }

  const booking = await createBooking(clientId, { status: 'COMPLETED', totalPrice: 8000, referencePhotos: JSON.stringify([`/api/files/reference/${referenceName}`]) })
  const thread = await prisma.chatThread.create({ data: { clientId, bookingId: booking.id } })
  await prisma.chatMessage.create({ data: { threadId: thread.id, senderId: clientId, content: '', imageUrl: `/api/files/chat/${chatName}` } })
  const payment = await prisma.payment.create({ data: { bookingId: booking.id, amount: 1000, method: 'GCASH', referenceNumber: 'PRIV-1', proofImageUrl: `/api/files/payment/${paymentName}`, status: 'PENDING_CONFIRMATION' } })
  return { booking, referenceName, chatName, paymentName, paymentId: payment.id }
}

describe('private file access', () => {
  let owner: Awaited<ReturnType<typeof createUser>>
  let client: Awaited<ReturnType<typeof createUser>>

  beforeEach(async () => {
    await resetDatabase()
    owner = await createUser('MASTER_ADMIN')
    client = await createUser('CLIENT')
  })

  it('serves payment, chat, and reference files only to the owner or Mr. E', async () => {
    const { referenceName, chatName, paymentName } = await stagePrivateFixture(client.id)
    const files = [
      ['payment', paymentName, 'image/png'],
      ['chat', chatName, 'image/png'],
      ['reference', referenceName, 'image/png'],
    ] as const

    anonymous()
    for (const [kind, filename] of files) {
      expect((await serveFile(request(`/api/files/${kind}/${filename}`), FILE_PARAMS(kind, filename))).status).toBe(401)
    }

    const staff = await createUser('SUB_ADMIN')
    actAs(staff)
    for (const [kind, filename] of files) {
      expect((await serveFile(request(`/api/files/${kind}/${filename}`), FILE_PARAMS(kind, filename))).status).toBe(403)
    }

    const otherClient = await createUser('CLIENT')
    actAs(otherClient)
    for (const [kind, filename] of files) {
      expect((await serveFile(request(`/api/files/${kind}/${filename}`), FILE_PARAMS(kind, filename))).status).toBe(403)
    }

    actAs(client)
    for (const [kind, filename, contentType] of files) {
      const response = await serveFile(request(`/api/files/${kind}/${filename}`), FILE_PARAMS(kind, filename))
      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toBe(contentType)
      expect(response.headers.get('cache-control')).toBe('private, no-store')
    }

    actAs(owner)
    for (const [kind, filename] of files) {
      expect((await serveFile(request(`/api/files/${kind}/${filename}`), FILE_PARAMS(kind, filename))).status).toBe(200)
    }
  })

  it('rejects traversal-shaped and unknown private paths', async () => {
    await stagePrivateFixture(client.id)
    actAs(owner)
    expect((await serveFile(request('/api/files/payment/..%2Fsecret.png'), FILE_PARAMS('payment', '..%2Fsecret.png'))).status).toBe(404)
    expect((await serveFile(request('/api/files/documents/file.png'), FILE_PARAMS('documents', 'file.png'))).status).toBe(404)
  })
})

describe('public price and rating privacy', () => {
  let owner: Awaited<ReturnType<typeof createUser>>
  let client: Awaited<ReturnType<typeof createUser>>

  beforeEach(async () => {
    await resetDatabase()
    owner = await createUser('MASTER_ADMIN')
    client = await createUser('CLIENT')
  })

  it('hides package and add-on prices from non-owners while settings are off', async () => {
    await createPackage(25000)
    await prisma.addOn.create({ data: { name: 'Photo wall', price: 500, unit: 'per event' } })

    const packages = await (await listPackages()).json()
    expect(packages.packages[0].basePrice).toBeNull()
    const addOns = await (await listAddOns()).json()
    expect(addOns.addOns[0].price).toBeNull()

    actAs(client)
    expect((await (await listPackages()).json()).packages[0].basePrice).toBeNull()

    actAs(owner)
    expect((await (await listPackages()).json()).packages[0].basePrice).toBe(25000)
    expect((await (await listAddOns()).json()).addOns[0].price).toBe(500)
  })

  it('exposes only published ratings with first name and last initial', async () => {
    const booking = await createBooking(client.id, { status: 'COMPLETED' })
    const secondBooking = await createBooking(client.id, { status: 'COMPLETED' })
    await prisma.rating.create({ data: { bookingId: booking.id, clientId: client.id, score: 5, comment: 'Wonderful event', isPublic: true } })
    await prisma.rating.create({ data: { bookingId: secondBooking.id, clientId: client.id, score: 4, isPublic: false } })

    anonymous()
    const response = await listRatings()
    expect(response.status).toBe(200)
    const data = await response.json()
    expect(data.ratings).toHaveLength(1)
    expect(data.ratings[0]).toEqual({
      id: data.ratings[0].id,
      score: 5,
      comment: 'Wonderful event',
      clientName: 'Client E.',
      eventType: 'Birthday',
    })
    expect(JSON.stringify(data)).not.toContain('Example')
    expect(data.average).toBe(5)

    actAs(client)
    const ratingResponse = await submitRating(request('/api/ratings', 'POST', { bookingId: booking.id, score: 5 }))
    expect(ratingResponse.status).toBe(409)
  })
})

describe('registration uniqueness', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('rejects duplicate emails and phone numbers', async () => {
    await createUser('CLIENT', { email: 'duplicate@test.invalid', phone: '09171112222' })
    anonymous()

    const emailBody = { email: 'DUPLICATE@test.invalid', phone: '09173334444', password: 'test-only-registration', firstName: 'New', lastName: 'Client' }
    expect((await register(request('/api/auth/register', 'POST', emailBody))).status).toBe(409)

    expect((await register(request('/api/auth/register', 'POST', { ...emailBody, email: 'fresh@test.invalid', phone: '09171112222' }))).status).toBe(409)

    const success = await register(request('/api/auth/register', 'POST', { ...emailBody, email: 'fresh@test.invalid', phone: '09173334444' }))
    expect(success.status).toBe(200)
    expect((await success.json()).user.email).toBe('fresh@test.invalid')
  })

  it('requires complete fields and an eight-character password', async () => {
    anonymous()
    const body = { email: 'incomplete@test.invalid', phone: '09175556666', password: 'short', firstName: 'New', lastName: 'Client' }
    expect((await register(request('/api/auth/register', 'POST', body))).status).toBe(400)
    expect((await register(request('/api/auth/register', 'POST', { ...body, password: 'long-enough', firstName: '' }))).status).toBe(400)
  })
})
