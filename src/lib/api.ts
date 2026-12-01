const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export function apiUrl(path: string): string {
  return `${apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`
}

export async function readApiJson<T>(response: Response): Promise<T> {
  if (!response.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    const message = response.status === 404
      ? 'This API endpoint is not deployed for the app yet.'
      : `The API returned an unexpected response (HTTP ${response.status}).`
    throw new Error(message)
  }
  return response.json() as Promise<T>
}
