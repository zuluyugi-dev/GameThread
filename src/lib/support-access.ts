import "server-only"

export function isSupportAgent(id: string) {
  return Boolean(id && process.env.GAMETHREAD_SUPPORT_AGENT_IDS?.split(",").some(value => value.trim() === id))
}
