const AUTH_SESSION_KEY = 'fcw_sso_auth_session'

export interface AuthSession {
  sid: string
  account: string
  srpSessionId: string
}

export function saveAuthSession(session: AuthSession) {
  sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session))
}

export function getAuthSession(): AuthSession | null {
  const raw = sessionStorage.getItem(AUTH_SESSION_KEY)
  if (!raw) return null

  try {
    const session = JSON.parse(raw) as Partial<AuthSession>
    if (!session.sid || !session.account || !session.srpSessionId) return null

    return {
      sid: session.sid,
      account: session.account,
      srpSessionId: session.srpSessionId,
    }
  } catch {
    clearAuthSession()
    return null
  }
}

export function clearAuthSession() {
  sessionStorage.removeItem(AUTH_SESSION_KEY)
}