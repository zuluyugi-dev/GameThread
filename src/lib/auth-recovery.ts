/** A user has already been inserted. Never delete it as compensation for a session error. */
export async function createInitialSession(create: () => Promise<{ token: string }>) {
  try {
    const { token } = await create()
    return { ok: true as const, token }
  } catch {
    return { ok: false as const }
  }
}
