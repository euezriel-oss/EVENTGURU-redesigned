import { prisma } from './prisma'
import { NotificationType, Prisma } from '@prisma/client'

interface CreateNotificationInput {
  userId: string
  type?: NotificationType
  title: string
  message: string
  referenceId?: string
  referenceType?: string
}

export async function createNotification(input: CreateNotificationInput, tx?: Prisma.TransactionClient) {
  return (tx || prisma).notification.create({
    data: {
      userId: input.userId,
      type: input.type || 'SYSTEM',
      title: input.title,
      message: input.message,
      referenceId: input.referenceId,
      referenceType: input.referenceType,
    },
  })
}
