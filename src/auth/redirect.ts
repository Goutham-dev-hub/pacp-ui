// Dedicated MSAL v5 bridge; do not initialize React, routing, or API calls here.
import { broadcastResponseToMainFrame } from '@azure/msal-browser/redirect-bridge'
void broadcastResponseToMainFrame().catch(() => {
  const status = document.getElementById('status')
  if (status)
    status.textContent =
      'The sign-in response could not be processed. Return to the application and try signing in again.'
})
