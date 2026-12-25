export const READ_TIMEOUT_MS = 12_000
export const WRITE_TIMEOUT_MS = 18_000

export class RequestTimeoutError extends Error {
  readonly timeoutMs: number

  constructor(timeoutMs: number) {
    super('Request timed out — check your connection and try again.')
    this.name = 'RequestTimeoutError'
    this.timeoutMs = timeoutMs
  }
}

export function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === 'AbortError'
}

export async function fetchAndReadWithTimeout<T>(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = READ_TIMEOUT_MS,
  readBody: (res: Response) => Promise<T>,
): Promise<T> {
  const { signal: parentSignal, ...restInit } = init
  const controller = new AbortController()
  let timedOut = false

  const onParentAbort = () => controller.abort(parentSignal?.reason)
  if (parentSignal) {
    if (parentSignal.aborted) {
      controller.abort(parentSignal.reason)
    } else {
      parentSignal.addEventListener('abort', onParentAbort, { once: true })
    }
  }

  const timer = window.setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)

  try {
    const res = await fetch(input, { ...restInit, signal: controller.signal })
    return await readBody(res)
  } catch (err) {
    if (timedOut) {
      throw new RequestTimeoutError(timeoutMs)
    }
    throw err
  } finally {
    window.clearTimeout(timer)
    if (parentSignal) {
      parentSignal.removeEventListener('abort', onParentAbort)
    }
  }
}

/**
 * Buffers the full response body while the timeout remains active, returning a
 * fresh Response whose .json() / .text() resolves immediately without risking a
 * cleared timer during slow body streaming.
 */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = READ_TIMEOUT_MS,
): Promise<Response> {
  return fetchAndReadWithTimeout(input, init, timeoutMs, async (res) => {
    const headers = new Headers()
    const contentType = res.headers.get('content-type')
    if (contentType) {
      headers.set('content-type', contentType)
    }
    const retryAfter = res.headers.get('retry-after')
    if (retryAfter) {
      headers.set('retry-after', retryAfter)
    }
    if (res.status === 204 || res.status === 205 || res.status === 304) {
      return new Response(null, {
        status: res.status,
        statusText: res.statusText,
        headers,
      })
    }
    const rawBody = await res.text()
    return new Response(rawBody, {
      status: res.status,
      statusText: res.statusText,
      headers,
    })
  })
}
