export async function requestJson<T>(url: string, init: RequestInit, fallbackMessage: string) {
  const response = await fetch(url, init)
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof data?.statusMessage === 'string' ? data.statusMessage : fallbackMessage)
  }
  return data as T
}
