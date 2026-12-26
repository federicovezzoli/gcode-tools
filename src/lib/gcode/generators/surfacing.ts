import type { UniversalParams } from '../types'

// gen_subdivided_line: subdivide a line into segments of ~1/5 second at drawspeed
function gen_subdivided_line(x0: number, y0: number, x1: number, y1: number, drawspeed: number): string {
  const fifth_second = drawspeed / 300 // how far do we go in 1/5th of a second
  const dist = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0))
  const raw_segs = fifth_second > 0 ? Math.ceil(dist / fifth_second) + 1 : 1
  const stroke_segs = Math.min(raw_segs, 5000) // safety cap
  const dx = (x1 - x0) / stroke_segs
  const dy = (y1 - y0) / stroke_segs
  let out = ''
  for (let i = 1; i <= stroke_segs; i++) {
    const x = x0 + i * dx
    const y = y0 + i * dy
    out += `G1 X${x.toFixed(3)} Y${y.toFixed(3)} F${drawspeed}\n`
  }
  return out
}

// surfacing_perim: trace the perimeter twice (once outer, once one stepover inward)
// to prevent tearout on the edges before filling
function surfacing_perim(
  xsize: number,
  ysize: number,
  stepover: number,
  _direction: string,
  zup: string,
  zdn: string,
  rapid: number,
  vertical: number,
  drawspeed: number,
): string {
  const xstart = -2 * stepover
  const ystart = 4 * stepover
  const slow = Math.ceil(drawspeed / 4)
  let out = ''

  out += `G0 ${zup} F${vertical}\n` // raise to zup
  out += `G0 X${xstart} Y${ystart} F${rapid}\n` // move to starting location where plunge occurs
  out += `G1 ${zdn} F${vertical}\n` // plunge to zdn
  out += `G1 X0 Y${ystart} F${slow}\n` // engage laterally but slowly
  out += gen_subdivided_line(0, ystart, 0, ysize, drawspeed) // run north along west edge
  out += gen_subdivided_line(0, ysize, xsize, ysize, drawspeed) // run east along north edge
  out += gen_subdivided_line(xsize, ysize, xsize, 0, drawspeed) // run south along east edge
  out += gen_subdivided_line(xsize, 0, 0, 0, drawspeed) // run west along south edge
  out += gen_subdivided_line(0, 0, 0, ystart, drawspeed) // north back to ystart

  // cut entire perimeter again, one stepover inward
  out += gen_subdivided_line(0, ystart, 0, 0, drawspeed)
  out += gen_subdivided_line(0, 0, stepover, 0, drawspeed)
  out += gen_subdivided_line(stepover, 0, stepover, ysize - stepover, drawspeed)
  out += gen_subdivided_line(stepover, ysize - stepover, xsize - stepover, ysize - stepover, drawspeed)
  out += gen_subdivided_line(xsize - stepover, ysize - stepover, xsize - stepover, stepover, drawspeed)
  out += gen_subdivided_line(xsize - stepover, stepover, stepover, stepover, drawspeed)
  out += gen_subdivided_line(stepover, stepover, 0, 0, drawspeed)

  out += `G0 ${zup} F${vertical}\n` // raise to zup
  return out
}

// surfacing: fill rectangle xmin,ymin to xmax,ymax with parallel strokes
function surfacing(
  xmin: number,
  ymin: number,
  xmax: number,
  ymax: number,
  stepover: number,
  axis: 'X' | 'Y',
  climb: boolean,
  zup: string,
  zdn: string,
  rapid: number,
  vertical: number,
  drawspeed: number,
  horizontalEntry: boolean = false,
  entryOffset: number = 0,
  zigzag: boolean = false,
): string {
  let strokestart: number, strokeend: number, rowstart: number, rowend: number, horiz: boolean

  if (axis === 'X') {
    // strokes always go left→right
    strokestart = xmin
    strokeend = xmax
    horiz = true
    // climb: step top→bottom; conventional: step bottom→top
    rowstart = climb ? ymax : ymin
    rowend = climb ? ymin : ymax
  } else {
    // strokes always go bottom→top
    strokestart = ymin
    strokeend = ymax
    horiz = false
    // climb: step left→right; conventional: step right→left
    rowstart = climb ? xmin : xmax
    rowend = climb ? xmax : xmin
  }

  if (stepover <= 0) return ''
  const nrows = Math.ceil(Math.abs(rowend - rowstart) / stepover) + 1
  // stepover is a guideline but we adjust so each row is equally spaced
  const rowstep = (rowend - rowstart) / (nrows - 1)

  // When horizontal_entry is on, plunge this far outside the stock edge before
  // entering laterally. Sign chosen so we always move away from the stock.
  const strokeSign = Math.sign(strokeend - strokestart) // +1 or -1
  const plungeOffset = horizontalEntry && entryOffset > 0 ? -strokeSign * entryOffset : 0
  const plungeCoord = strokestart + plungeOffset
  // Preserve the original integer formatting for the stroke-start coord when
  // there is no offset, so existing fixture output is unchanged.
  const fmtPlunge = (n: number) => (plungeOffset === 0 ? `${n}` : n.toFixed(3))
  // zig-zag + horizontal entry: overshoot the far edge too, so step-overs happen outside the stock
  const farCoord = strokeend + (zigzag ? -plungeOffset : 0)
  // cutting move in stroke/row space, mapped to X/Y
  const seg = (s0: number, r0: number, s1: number, r1: number) =>
    horiz ? gen_subdivided_line(s0, r0, s1, r1, drawspeed) : gen_subdivided_line(r0, s0, r1, s1, drawspeed)

  let out = ''
  for (let row = 0; row < nrows; row++) {
    const rowcoord = rowstart + row * rowstep
    if (zigzag && row > 0) {
      // stay down: step over at the end of the previous stroke, then cut back the other way
      const at = row % 2 === 1 ? farCoord : plungeCoord
      out += seg(at, rowcoord - rowstep, at, rowcoord)
      out += seg(at, rowcoord, row % 2 === 1 ? plungeCoord : farCoord, rowcoord)
    } else if (horiz) {
      out += `G0 ${zup} F${vertical}\n` // raise to zup
      out += `G0 X${fmtPlunge(plungeCoord)} Y${rowcoord.toFixed(3)} F${rapid}\n` // rapid to plunge point (outside stock when horizontal_entry)
      out += `G1 ${zdn} F${vertical}\n` // plunge to zdn
      out += gen_subdivided_line(plungeCoord, rowcoord, farCoord, rowcoord, drawspeed)
    } else {
      out += `G0 ${zup} F${vertical}\n` // raise to zup
      out += `G0 X${rowcoord.toFixed(3)} Y${fmtPlunge(plungeCoord)} F${rapid}\n` // rapid to plunge point (outside stock when horizontal_entry)
      out += `G1 ${zdn} F${vertical}\n` // plunge to zdn
      out += gen_subdivided_line(rowcoord, plungeCoord, rowcoord, farCoord, drawspeed)
    }
  }
  out += `G0 ${zup} F${vertical}\n` // raise to zup
  out += `G0 X0 Y0 F${rapid}\n` // rapid move to 0,0
  return out
}

export function generateSurfacing(
  stepover: number,
  axis: 'X' | 'Y',
  climb: boolean,
  perimeter: boolean,
  passes: number,
  pauseEvery: number,
  bitWidth: number,
  horizontalEntry: boolean,
  entrySlack: number,
  zigzag: boolean,
  u: UniversalParams,
): string {
  const { pen_d, pen_u, rapid, vertical, drawspeed, xsize, ysize } = u
  const zu = ` Z${pen_u}`
  // entryOffset = half the bit diameter + slack, so the bit center clears the stock edge
  const entryOffset = horizontalEntry ? bitWidth / 2 + entrySlack : 0
  let out = ''

  if (passes <= 1) {
    const zd = ` Z${pen_d}`
    if (perimeter) {
      out += surfacing_perim(xsize, ysize, stepover, axis, zu, zd, rapid, vertical, drawspeed)
      if (axis === 'X') {
        out += surfacing(
          0,
          2 * stepover,
          xsize,
          ysize - 2 * stepover,
          stepover,
          axis,
          climb,
          zu,
          zd,
          rapid,
          vertical,
          drawspeed,
          horizontalEntry,
          entryOffset,
          zigzag,
        )
      } else {
        out += surfacing(
          2 * stepover,
          0,
          xsize - 2 * stepover,
          ysize,
          stepover,
          axis,
          climb,
          zu,
          zd,
          rapid,
          vertical,
          drawspeed,
          horizontalEntry,
          entryOffset,
          zigzag,
        )
      }
    } else {
      out += surfacing(
        0,
        0,
        xsize,
        ysize,
        stepover,
        axis,
        climb,
        zu,
        zd,
        rapid,
        vertical,
        drawspeed,
        horizontalEntry,
        entryOffset,
        zigzag,
      )
    }
  } else {
    for (let pass = 1; pass <= passes; pass++) {
      const zd = ` Z${(pen_d * pass).toFixed(3)}`

      // Label every pass for clarity in the G-code file.
      out += `; --- Pass ${pass} of ${passes} ---\n`

      if (perimeter) {
        out += surfacing_perim(xsize, ysize, stepover, axis, zu, zd, rapid, vertical, drawspeed)
        if (axis === 'X') {
          out += surfacing(
            0,
            2 * stepover,
            xsize,
            ysize - 2 * stepover,
            stepover,
            axis,
            climb,
            zu,
            zd,
            rapid,
            vertical,
            drawspeed,
            horizontalEntry,
            entryOffset,
            zigzag,
          )
        } else {
          out += surfacing(
            2 * stepover,
            0,
            xsize - 2 * stepover,
            ysize,
            stepover,
            axis,
            climb,
            zu,
            zd,
            rapid,
            vertical,
            drawspeed,
            horizontalEntry,
            entryOffset,
            zigzag,
          )
        }
      } else {
        out += surfacing(
          0,
          0,
          xsize,
          ysize,
          stepover,
          axis,
          climb,
          zu,
          zd,
          rapid,
          vertical,
          drawspeed,
          horizontalEntry,
          entryOffset,
          zigzag,
        )
      }

      // Pause after this pass if requested and it's not the last pass.
      if (pass < passes && pauseEvery > 0 && pass % pauseEvery === 0) {
        out += `M0 ; Pass ${pass} of ${passes} complete - vacuum chips and check depth if needed\n`
      }
    }
  }

  return out
}
