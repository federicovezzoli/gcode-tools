import { describe, expect, it } from 'vitest'
import { readQuery, writeQuery } from '../query-state'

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
