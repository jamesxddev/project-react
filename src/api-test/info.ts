export const infoUrl = 'https://app-xplore-dev-api-a4d182.azurewebsites.net/api/Info'

export type InfoResult =
  | { ok: true; status: string; name: string; environment: string; version: string }
  | { ok: false; error: string }

function text(value: unknown) {
  return typeof value === 'string' ? value : ''
}

export async function fetchInfo(fetchImpl: typeof fetch = fetch): Promise<InfoResult> {
  let response: Response
  try {
    response = await fetchImpl(infoUrl, { method: 'GET' })
  } catch {
    return { ok: false, error: 'The API could not be reached.' }
  }
  if (!response.ok) return { ok: false, error: `The API returned ${response.status}.` }
  let body: unknown
  try {
    body = await response.json()
  } catch {
    return { ok: false, error: 'The API response was not JSON.' }
  }
  const record = body && typeof body === 'object' ? (body as { status?: unknown; data?: unknown }) : null
  const data = record?.data && typeof record.data === 'object' ? (record.data as Record<string, unknown>) : null
  return {
    ok: true,
    status: text(record?.status),
    name: text(data?.name),
    environment: text(data?.environment),
    version: text(data?.version),
  }
}
