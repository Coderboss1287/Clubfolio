export const API_CONNECTION_ERROR_EVENT = 'clubfolio:api-connection-error'
export const API_CONNECTION_OK_EVENT = 'clubfolio:api-connection-ok'

export function reportApiFailure(message?: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(API_CONNECTION_ERROR_EVENT, { detail: { message } }),
    )
  }
}

export function reportApiSuccess() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(API_CONNECTION_OK_EVENT))
  }
}
