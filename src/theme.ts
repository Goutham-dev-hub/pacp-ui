const preferenceKey = 'control-plane.theme'

function applyTheme(theme: 'light' | 'dark') {
  document.documentElement.dataset.theme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#0e202a' : '#f8fafc')
}

export function initializeTheme() {
  let theme: 'light' | 'dark' = 'light'
  try {
    if (localStorage.getItem(preferenceKey) === 'dark') theme = 'dark'
  } catch {
    /* Theme switching also works without browser storage. */
  }
  applyTheme(theme)
  window.addEventListener('keydown', (event) => {
    const target = event.target
    if (
      target instanceof HTMLElement &&
      target.closest('input, textarea, select, [contenteditable="true"]')
    )
      return
    if (
      event.ctrlKey &&
      event.altKey &&
      !event.shiftKey &&
      !event.metaKey &&
      event.code === 'KeyD' &&
      !event.repeat
    ) {
      event.preventDefault()
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
      applyTheme(next)
      try {
        localStorage.setItem(preferenceKey, next)
      } catch {
        /* Keep the in-memory preference. */
      }
    }
  })
}
