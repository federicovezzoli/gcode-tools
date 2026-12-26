'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { downloadGcode, GcodeOutput } from '@/components/gcode-output'
import { ModeDescription } from '@/components/mode-description'
import { ModeParamsForm } from '@/components/mode-params'
import { ModeSelector } from '@/components/mode-selector'
import { ToolpathPreview } from '@/components/toolpath-preview'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { UniversalParamsForm } from '@/components/universal-params'
import { BASE_UNIVERSAL, DEFAULT_MODE_PARAMS, MODE_FEEDRATE_DEFAULTS } from '@/lib/defaults'
import { generateGcode, getFilename, type Mode, type UniversalParams } from '@/lib/gcode'
import { readQuery, writeQuery } from '@/lib/query-state'

interface ToolPageProps {
  mode: Mode
}

export function ToolPage({ mode }: ToolPageProps) {
  const router = useRouter()
  const universalDefaults: UniversalParams = { ...BASE_UNIVERSAL, ...(MODE_FEEDRATE_DEFAULTS[mode] ?? {}) }
  const modeDefaults = DEFAULT_MODE_PARAMS[mode] ?? {}
  const [universal, setUniversal] = useState<UniversalParams>(universalDefaults)
  const [modeParams, setModeParams] = useState<Record<string, any>>(modeDefaults)
  const [gcode, setGcode] = useState('')
  const [filename, setFilename] = useState('')
  const [isDirty, setIsDirty] = useState(false)

  // Restore from the URL after mount: the page is statically exported, so the query isn't known at render time.
  // biome-ignore lint/correctness/useExhaustiveDependencies: run once per mode; defaults are derived from mode
  useEffect(() => {
    const search = new URLSearchParams(window.location.search)
    setUniversal(readQuery(universalDefaults, search))
    setModeParams(readQuery(modeDefaults, search))
  }, [mode])

  function syncUrl(u: UniversalParams, m: Record<string, any>) {
    const query = writeQuery([
      [u, universalDefaults],
      [m, modeDefaults],
    ])
    window.history.replaceState(null, '', window.location.pathname + query)
  }

  function handleUniversalChange(params: UniversalParams) {
    setUniversal(params)
    syncUrl(params, modeParams)
    setIsDirty(true)
  }

  function handleModeParamsChange(params: Record<string, any>) {
    setModeParams(params)
    syncUrl(universal, params)
    setIsDirty(true)
  }

  function handleGenerate() {
    const code = generateGcode(mode, universal, modeParams as any)
    const fname = getFilename(mode, universal, modeParams)
    setGcode(code)
    setFilename(fname)
    setIsDirty(false)
  }

  return (
    <main className="container mx-auto px-4 py-6 max-w-5xl space-y-4">
      <ModeSelector value={mode} onChange={(m) => router.push(`/${m}`)} />
      <ModeDescription mode={mode} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UniversalParamsForm value={universal} onChange={handleUniversalChange} mode={mode} />
        <ModeParamsForm
          mode={mode}
          value={modeParams}
          onChange={handleModeParamsChange}
          xsize={universal.xsize}
          ysize={universal.ysize}
        />
      </div>

      <Button onClick={handleGenerate} className="w-full" size="lg">
        Generate G-Code
      </Button>

      <Tabs defaultValue="preview">
        <div className="flex items-center justify-between gap-2">
          <TabsList>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="gcode">G-Code</TabsTrigger>
          </TabsList>
          {gcode && (
            <Button size="sm" onClick={() => downloadGcode(gcode, filename)}>
              Download
            </Button>
          )}
        </div>
        <TabsContent value="preview" className="mt-3">
          <ToolpathPreview gcode={isDirty ? '' : gcode} mode={mode} modeParams={modeParams} universal={universal} />
        </TabsContent>
        <TabsContent value="gcode" className="mt-3">
          <GcodeOutput gcode={gcode} filename={filename} />
        </TabsContent>
      </Tabs>
    </main>
  )
}
