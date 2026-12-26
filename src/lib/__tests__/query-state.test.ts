import { describe, expect, it } from 'vitest'
import { BASE_UNIVERSAL, DEFAULT_MODE_PARAMS } from '../defaults'
import { readQuery, STRING_CHOICES, writeQuery } from '../query-state'

const defaults = { xsize: 100, zero: false, pass_axis: 'Y' }

describe('query-state', () => {
  it('round-trips changed values only', () => {
    const values = { xsize: 250.5, zero: true, pass_axis: 'Y' }
    const qs = writeQuery([[values, defaults]])
    expect(qs).toBe('?xsize=250.5&zero=true')
    expect(readQuery(defaults, new URLSearchParams(qs))).toEqual(values)
  })

  it('returns empty string when nothing changed', () => {
    expect(writeQuery([[defaults, defaults]])).toBe('')
  })

  it('ignores garbage and unknown keys', () => {
    const qs = new URLSearchParams('xsize=abc&zero=yes&evil=1&pass_axis=X')
    expect(readQuery(defaults, qs)).toEqual({ xsize: 100, zero: false, pass_axis: 'X' })
    expect(readQuery(defaults, new URLSearchParams('xsize='))).toEqual(defaults)
    expect(readQuery(defaults, new URLSearchParams('pass_axis=Z'))).toEqual(defaults)
  })
})

describe('default params stay URL-safe', () => {
  const allModeDefaults = Object.entries(DEFAULT_MODE_PARAMS)

  it('every string default has allowed values, or it would never restore from the URL', () => {
    for (const params of [BASE_UNIVERSAL, ...allModeDefaults.map(([, p]) => p)]) {
      for (const [key, v] of Object.entries(params)) {
        if (typeof v === 'string') expect(STRING_CHOICES[key], key).toContain(v)
      }
    }
  })

  it('mode param names never collide with universal ones (they share one query string)', () => {
    for (const [mode, params] of allModeDefaults) {
      for (const key of Object.keys(params)) expect(BASE_UNIVERSAL, `${mode}.${key}`).not.toHaveProperty(key)
    }
  })
})
