import { beforeEach, describe, expect, it } from 'vitest'
import { GET as unreadChat } from '@/app/api/chat/unread/route'
import { actAs, anonymous, createUser, prisma, resetDatabase } from '../api-helpers'

describe('chat unread count', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('requires authentication and keeps chat unavailable to sub-admins', async () => {
    anonymous()
    expect((await unreadChat()).status).toBe(401)

    const staff = await createUser('SUB_ADMIN')
    actAs(staff)
    expect((await unreadChat()).status).toBe(403)
  })

  it('counts only unread incoming messages in the signed-in client’s threads', async () => {
    const owner = await createUser('MASTER_ADMIN')
    const client = await createUser('CLIENT')
    const otherClient = await createUser('CLIENT')
    const thread = await prisma.chatThread.create({ data: { clientId: client.id } })
    const otherThread = await prisma.chatThread.create({ data: { clientId: otherClient.id } })

    await prisma.chatMessage.createMany({ data: [
      { threadId: thread.id, senderId: owner.id, content: 'First unread reply' },
      { threadId: thread.id, senderId: owner.id, content: 'Second unread reply' },
      { threadId: thread.id, senderId: owner.id, content: 'Already read', readAt: new Date() },
      { threadId: thread.id, senderId: client.id, content: 'My own message' },
      { threadId: otherThread.id, senderId: owner.id, content: 'Another client’s message' },
    ] })

    actAs(client)
    const response = await unreadChat()
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ unreadTotal: 2 })
  })

  it('returns the owner’s aggregate without serializing threads or messages', async () => {
    const owner = await createUser('MASTER_ADMIN')
    const firstClient = await createUser('CLIENT')
    const secondClient = await createUser('CLIENT')
    const firstThread = await prisma.chatThread.create({ data: { clientId: firstClient.id } })
    const secondThread = await prisma.chatThread.create({ data: { clientId: secondClient.id } })

    await prisma.chatMessage.createMany({ data: [
      { threadId: firstThread.id, senderId: firstClient.id, content: 'Private client one message' },
      { threadId: secondThread.id, senderId: secondClient.id, content: 'Private client two message' },
      { threadId: secondThread.id, senderId: owner.id, content: 'My own reply' },
      { threadId: firstThread.id, senderId: firstClient.id, content: 'Already read', readAt: new Date() },
    ] })

    actAs(owner)
    const response = await unreadChat()
    expect(response.status).toBe(200)
    const body = await response.text()
    expect(JSON.parse(body)).toEqual({ unreadTotal: 2 })
    expect(body).not.toContain('Private client')
    expect(body).not.toContain('threads')
  })
})
