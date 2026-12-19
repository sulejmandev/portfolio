// Vite serves fingerprinted files. The offline bundle uses the same loader with data URLs.
export async function decompress(url: string, signal?: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok || !response.body)
    throw new Error(`Geometry download failed (${response.status})`)
  return new Response(response.body.pipeThrough(new DecompressionStream('deflate')))
}
