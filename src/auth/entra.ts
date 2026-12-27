import {
  PublicClientApplication,
  InteractionRequiredAuthError,
  type AccountInfo,
} from '@azure/msal-browser'
import type { AppConfig } from '../config-schema'

let initialization: Promise<PublicClientApplication> | undefined
export function initializeEntra(config: AppConfig) {
  initialization ??= (async () => {
    const appBase = new URL(import.meta.env.BASE_URL, window.location.origin).href
    const redirectUri = config.redirectUri || new URL('redirect.html', appBase).href
    if (
      new URL(redirectUri).origin !== window.location.origin ||
      new URL(redirectUri).hash ||
      new URL(redirectUri).search
    )
      throw new Error('Use a redirect URI on this application’s origin without query or fragment.')
    const client = new PublicClientApplication({
      auth: {
        clientId: config.clientId,
        authority: `https://login.microsoftonline.com/${config.tenantId}`,
        redirectUri,
        postLogoutRedirectUri: appBase,
      },
      cache: { cacheLocation: 'sessionStorage' },
    })
    await client.initialize()
    const response = await client.handleRedirectPromise()
    const accounts = client.getAllAccounts()
    const account =
      response?.account || client.getActiveAccount() || (accounts.length === 1 ? accounts[0] : null)
    client.setActiveAccount(account)
    return client
  })().catch((error) => {
    initialization = undefined
    throw error
  })
  return initialization
}
export function accountUser(account: AccountInfo) {
  const roles = account.idTokenClaims?.roles
  return {
    id: account.homeAccountId,
    name: account.name || account.username,
    email: account.username,
    roles: Array.isArray(roles) ? roles.filter((r): r is string => typeof r === 'string') : [],
  }
}
export { InteractionRequiredAuthError }
