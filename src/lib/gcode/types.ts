export type Mode =
  | 'x'
  | 'y'
  | 'xy'
  | 'perim'
  | 'squareness'
  | 'ztest-corners'
  | 'ztest-grid'
  | 'dense-segments'
  | 'accel-x'
  | 'accel-y'
  | 'surfacing'
  | 'hog'
  | 'drill-grid'

export type Direction = 'N' | 'S' | 'E' | 'W'

// Row-major order: the zero-reference picker renders this as a 3x3 grid.
export const ZERO_REFS = [
  'top-left',
  'top-center',
  'top-right',
  'middle-left',
  'middle-center',
  'middle-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const

export type ZeroRef = (typeof ZERO_REFS)[number]

export interface UniversalParams {
  zero: boolean
  zero_ref?: ZeroRef // which point on the workpiece is the G92 origin; defaults to 'bottom-left'
  pen_d: number
  pen_u: number
  rapid: number
  vertical: number
  drawspeed: number
  drawspeed_slow: number
  xsize: number
  ysize: number
}

export interface RulerParams {
  mode: 'x' | 'y' | 'xy'
}

export interface PerimParams {
  direction: Direction
}

export interface ZTestParams {
  zxsize: number
}

export interface DenseParams {
  dense_minseg: number
  dense_maxseg: number
  dense_efficient: boolean
  dense_diagonal: boolean
}

export interface AccelParams {
  accel_low: number
  accel_high: number
  accel_tests: number
}

export interface SurfacingParams {
  stepover: number
  pass_axis: 'X' | 'Y'
  climb: boolean
  perimeter: boolean
  bit_width: number
  passes: number
  horizontal_entry: boolean
  entry_slack: number
  zigzag: boolean
}

export interface HogParams {
  orientation: 'X' | 'Y'
  hog_count: number
  hog_offset: number
  final_feedrate: number
  final_stepover: number
}

export interface DrillGridParams {
  spacing_x: number
  spacing_y: number
}

export type ModeParams =
  | RulerParams
  | PerimParams
  | ZTestParams
  | DenseParams
  | AccelParams
  | SurfacingParams
  | HogParams
  | DrillGridParams
