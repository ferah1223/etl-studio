import { create } from 'zustand'

export type DataType = 'string' | 'number' | 'boolean' | 'date' | 'null'

export interface ColumnProfile {
  name: string
  type: DataType
  nullCount: number
  uniqueCount: number
  min?: number | string
  max?: number | string
  mean?: number
  median?: number
  mode?: string | number | boolean
  values: (string | number | boolean | null)[]
}

export interface PipelineStep {
  id: string
  type: 'upload' | 'clean' | 'transform' | 'visualize' | 'export'
  label: string
  timestamp: number
  description: string
  data: Record<string, unknown>
}

export type Row = Record<string, string | number | boolean | null>

export interface AppState {
  // Data
  rawData: Row[]
  data: Row[]
  columns: string[]
  columnProfiles: ColumnProfile[]
  fileName: string
  fileSize: number

  // UI
  currentPage: 'upload' | 'preview' | 'clean' | 'transform' | 'visualize' | 'export'
  isDarkMode: boolean

  // Pipeline
  pipeline: PipelineStep[]
  pipelineIndex: number

  // Actions
  setData: (data: Row[], fileName: string, fileSize: number) => void
  setCurrentPage: (page: AppState['currentPage']) => void
  toggleDarkMode: () => void
  addPipelineStep: (step: Omit<PipelineStep, 'id' | 'timestamp'>) => void
  undo: () => void
  redo: () => void
  applyData: (data: Row[], step: Omit<PipelineStep, 'id' | 'timestamp'>) => void
  resetData: () => void
}

function detectType(value: string | number | boolean | null): DataType {
  if (value === null || value === '' || value === undefined) return 'null'
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return 'number'
  const str = String(value)
  if (!isNaN(Number(str)) && str.trim() !== '') return 'number'
  if (str.toLowerCase() === 'true' || str.toLowerCase() === 'false') return 'boolean'
  const date = new Date(str)
  if (!isNaN(date.getTime()) && /\d{4}[-/]\d{2}[-/]\d{2}/.test(str)) return 'date'
  return 'string'
}

function profileData(data: Row[], columns: string[]): ColumnProfile[] {
  return columns.map(col => {
    const values = data.map(row => row[col] ?? null)
    const nonNull = values.filter(v => v !== null && v !== '') as (string | number | boolean)[]
    const nullCount = values.length - nonNull.length

    const types = nonNull.map(detectType)
    const typeCounts = types.reduce((acc, t) => { acc[t] = (acc[t] || 0) + 1; return acc }, {} as Record<string, number>)
    const dominantType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] as DataType || 'string'

    const uniqueSet = new Set(nonNull.map(String))
    const uniqueCount = uniqueSet.size

    let min: number | string | undefined
    let max: number | string | undefined
    let mean: number | undefined
    let median: number | undefined
    let mode: string | number | boolean | undefined

    if (dominantType === 'number') {
      const nums = nonNull.map(Number).filter(n => !isNaN(n))
      if (nums.length > 0) {
        min = Math.min(...nums)
        max = Math.max(...nums)
        mean = nums.reduce((a, b) => a + b, 0) / nums.length
        const sorted = [...nums].sort((a, b) => a - b)
        median = sorted.length % 2 === 0
          ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
          : sorted[Math.floor(sorted.length / 2)]
      }
    } else if (dominantType === 'date') {
      const dates = nonNull.map(d => new Date(String(d)).getTime()).filter(n => !isNaN(n))
      if (dates.length > 0) {
        min = new Date(Math.min(...dates)).toISOString().split('T')[0]
        max = new Date(Math.max(...dates)).toISOString().split('T')[0]
      }
    }

    const freq = nonNull.reduce((acc, v) => { const k = String(v); acc[k] = (acc[k] || 0) + 1; return acc }, {} as Record<string, number>)
    const modeEntry = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]
    if (modeEntry) mode = modeEntry[0]

    return { name: col, type: dominantType, nullCount, uniqueCount, min, max, mean, median, mode, values }
  })
}

let stepCounter = 0
const genId = () => `step-${Date.now()}-${++stepCounter}`

export const useStore = create<AppState>((set, get) => ({
  rawData: [],
  data: [],
  columns: [],
  columnProfiles: [],
  fileName: '',
  fileSize: 0,
  currentPage: 'upload',
  isDarkMode: true,
  pipeline: [],
  pipelineIndex: -1,

  setData: (data, fileName, fileSize) => {
    const columns = data.length > 0 ? Object.keys(data[0]) : []
    const columnProfiles = profileData(data, columns)
    set({ rawData: data, data, columns, columnProfiles, fileName, fileSize })
  },

  setCurrentPage: (page) => set({ currentPage: page }),
  toggleDarkMode: () => set(s => ({ isDarkMode: !s.isDarkMode })),

  addPipelineStep: (step) => {
    const s = get()
    const newStep: PipelineStep = { ...step, id: genId(), timestamp: Date.now() }
    const pipeline = [...s.pipeline.slice(0, s.pipelineIndex + 1), newStep]
    set({ pipeline, pipelineIndex: pipeline.length - 1 })
  },

  undo: () => {
    const s = get()
    if (s.pipelineIndex > 0) {
      const newIndex = s.pipelineIndex - 1
      set({ pipelineIndex: newIndex })
    }
  },

  redo: () => {
    const s = get()
    if (s.pipelineIndex < s.pipeline.length - 1) {
      const newIndex = s.pipelineIndex + 1
      set({ pipelineIndex: newIndex })
    }
  },

  applyData: (newData, step) => {
    const columns = newData.length > 0 ? Object.keys(newData[0]) : []
    const columnProfiles = profileData(newData, columns)
    set({ data: newData, columns, columnProfiles })
    get().addPipelineStep(step)
  },

  resetData: () => {
    const s = get()
    const columns = s.rawData.length > 0 ? Object.keys(s.rawData[0]) : []
    const columnProfiles = profileData(s.rawData, columns)
    set({ data: s.rawData, columns, columnProfiles, pipeline: [], pipelineIndex: -1 })
  },
}))
