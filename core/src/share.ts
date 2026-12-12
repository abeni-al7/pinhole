// A shared link carries the workflows in the URL fragment, compressed. Browsers never send the
// fragment to a server, so the text goes only to whoever opens the link.

export const SHARE_LIMIT = 6_000

const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream))
  return new Uint8Array(await out.arrayBuffer())
}

/** The fragment for a link, or a reason it cannot be made. Long workflows make URLs some tools cut. */
export async function toFragment(text: string): Promise<string> {
  const packed = b64url(await pipe(new TextEncoder().encode(text), new CompressionStream('deflate-raw')))
  if (packed.length > SHARE_LIMIT) throw new Error(`These workflows make a link of ${packed.length} characters; links stop at ${SHARE_LIMIT}. Share one workflow at a time.`)
  return `w=${packed}`
}

export async function fromFragment(hash: string): Promise<string | null> {
  const m = /^#?w=([A-Za-z0-9_-]+)$/.exec(hash)
  if (!m) return null
  try {
    const bytes = await pipe(unb64url(m[1]!), new DecompressionStream('deflate-raw'))
    if (bytes.length > 400_000) return null
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return null
  }
}
