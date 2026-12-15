export type YouTubeDetails = {
  title: string
  artist: string
}

export function youtubeOembedUrl(videoUrl: string) {
  return `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`
}

export async function fetchYouTubeTitle(
  videoUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<YouTubeDetails | null> {
  try {
    const response = await fetchImpl(youtubeOembedUrl(videoUrl))
    if (!response.ok) return null
    const body = (await response.json()) as { title?: unknown; author_name?: unknown }
    if (typeof body.title !== 'string') return null
    const title = body.title.trim()
    if (!title) return null
    const artist = typeof body.author_name === 'string' ? body.author_name.trim() : ''
    return { title, artist }
  } catch {
    return null
  }
}
