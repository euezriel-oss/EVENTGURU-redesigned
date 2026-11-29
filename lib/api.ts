import { NextResponse } from 'next/server'
import { handleError } from './session'

export type ApiResponse<T> = { ok: true; data: T } | { ok: false; response: NextResponse }

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

export function serverError(error: unknown, fallback: string) {
  const handled = handleError(error, fallback)
  return NextResponse.json(handled.body, { status: handled.status })
}

export async function parseJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T
  } catch {
    return null
  }
}
