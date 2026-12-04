const encoder = new TextEncoder()

// Hashing first gives both buffers the same length, which timingSafeEqual requires.
async function isEqualConstantTime(a, b) {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ])
  return crypto.subtle.timingSafeEqual(hashA, hashB)
}

async function isAuthorized(request, env) {
  const header = request.headers.get('Authorization') ?? ''
  if (!header.startsWith('Basic ')) return false
  // Unset secrets would otherwise make "undefined:undefined" a valid login.
  if (!env.BASIC_AUTH_USER || !env.BASIC_AUTH_PASSWORD) return false

  const expected = `${env.BASIC_AUTH_USER}:${env.BASIC_AUTH_PASSWORD}`
  try {
    return await isEqualConstantTime(atob(header.slice(6)), expected)
  }
  catch {
    // atob throws on malformed base64 sent by the client
    return false
  }
}

export default {
  async fetch(request, env) {
    if (!(await isAuthorized(request, env))) {
      return new Response('Unauthorized', {
        status: 401,
        headers: { 'WWW-Authenticate': 'Basic realm="Restricted Access", charset="UTF-8"' },
      })
    }
    return env.ASSETS.fetch(request)
  },
}
