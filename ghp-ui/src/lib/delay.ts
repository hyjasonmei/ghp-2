export function delay(minMs: number, maxMs?: number): Promise<void> {
  const max = maxMs ?? minMs
  const ms = minMs + Math.random() * (max - minMs)
  return new Promise((resolve) => setTimeout(resolve, ms))
}
