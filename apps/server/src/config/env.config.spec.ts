import 'reflect-metadata'
import { describe, expect, it } from 'vitest'
import { validateEnv } from './env.config.js'

const base = { DATABASE_URL: 'postgresql://x', PORT: '3000' }

describe('validateEnv JWT_SECRET', () => {
  it('accepts a 16 character secret outside production', () => {
    expect(validateEnv({ ...base, JWT_SECRET: 'a'.repeat(16) }).JWT_SECRET).toHaveLength(16)
  })

  it('rejects a secret shorter than 32 characters in production', () => {
    expect(() =>
      validateEnv({ ...base, NODE_ENV: 'production', JWT_SECRET: 'a'.repeat(31) })
    ).toThrow(/JWT_SECRET/)
  })

  it('accepts a 32 character secret in production', () => {
    expect(
      validateEnv({ ...base, NODE_ENV: 'production', JWT_SECRET: 'a'.repeat(32) }).JWT_SECRET
    ).toHaveLength(32)
  })
})
