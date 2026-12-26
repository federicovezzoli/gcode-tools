import type { Mode, UniversalParams } from '@/lib/gcode'

export const BASE_UNIVERSAL: UniversalParams = {
  zero: false,
  zero_ref: 'bottom-left',
  pen_d: -0.5,
  pen_u: 0.5,
  rapid: 2000,
  vertical: 800,
  drawspeed: 1000,
  drawspeed_slow: 200,
  xsize: 100,
  ysize: 100,
}

export const MODE_FEEDRATE_DEFAULTS: Partial<Record<Mode, Partial<UniversalParams>>> = {
  surfacing: { vertical: 300, rapid: 2700, drawspeed: 2100, pen_d: -2, pen_u: 10 },
  'drill-grid': { vertical: 300, pen_d: -10, pen_u: 5 },
}

export const DEFAULT_MODE_PARAMS: Record<string, Record<string, any>> = {
  x: {},
  y: {},
  xy: {},
  perim: { direction: 'E' },
  squareness: { direction: 'E' },
  'ztest-corners': { zxsize: 14 },
  'ztest-grid': { zxsize: 14 },
  'dense-segments': { dense_minseg: 0.02, dense_maxseg: 0.5, dense_efficient: false, dense_diagonal: false },
  'accel-x': { accel_low: 100, accel_high: 1000, accel_tests: 10 },
  'accel-y': { accel_low: 100, accel_high: 1000, accel_tests: 10 },
  surfacing: {
    stepover: 27,
    pass_axis: 'Y',
    climb: true,
    perimeter: false,
    bit_width: 35,
    passes: 1,
    horizontal_entry: false,
    entry_slack: 2,
    zigzag: false,
  },
  hog: { orientation: 'X', hog_count: 1, hog_offset: 10, final_feedrate: 1000, final_stepover: 3 },
  'drill-grid': { spacing_x: 50, spacing_y: 50 },
}
