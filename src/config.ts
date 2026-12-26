import { resolveConfig } from './config-schema'
export const configResult = (() => {
  try {
    return { config: resolveConfig(import.meta.env, import.meta.env.DEV), error: null }
  } catch (error) {
    return {
      config: null,
      error: error instanceof Error ? error.message : 'Invalid application configuration.',
    }
  }
})()
