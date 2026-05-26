import * as XLSX from 'xlsx'
import Papa from 'papaparse'
import type { Row } from '../store'

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function parseCSV(file: File): Promise<Row[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        resolve(results.data as Row[])
      },
      error: (err) => reject(err),
    })
  })
}

export function parseTSV(file: File): Promise<Row[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      delimiter: '\t',
      complete: (results) => {
        resolve(results.data as Row[])
      },
      error: (err) => reject(err),
    })
  })
}

export function parseJSON(file: File): Promise<Row[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string)
        if (Array.isArray(json)) resolve(json)
        else if (json && typeof json === 'object') resolve([json])
        else reject(new Error('Invalid JSON structure'))
      } catch (err) { reject(err) }
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}

export function parseExcel(file: File): Promise<Row[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target?.result, { type: 'array' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const data = XLSX.utils.sheet_to_json(ws) as Row[]
        resolve(data)
      } catch (err) { reject(err) }
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(file)
  })
}

export function parseFile(file: File): Promise<Row[]> {
  const ext = file.name.split('.').pop()?.toLowerCase()
  switch (ext) {
    case 'csv': return parseCSV(file)
    case 'tsv': return parseTSV(file)
    case 'json': return parseJSON(file)
    case 'xlsx': case 'xls': return parseExcel(file)
    default: return parseCSV(file)
  }
}

export function exportCSV(data: Row[], filename: string) {
  const csv = Papa.unparse(data)
  downloadBlob(csv, `${filename}.csv`, 'text/csv')
}

export function exportJSON(data: Row[], filename: string) {
  const json = JSON.stringify(data, null, 2)
  downloadBlob(json, `${filename}.json`, 'application/json')
}

export function exportExcel(data: Row[], filename: string) {
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Data')
  XLSX.writeFile(wb, `${filename}.xlsx`)
}

function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function evaluateExpression(expr: string, row: Row): number | null {
  try {
    const keys = Object.keys(row)
    const values = keys.map(k => row[k])
    const fn = new Function(...keys, `return (${expr})`)
    const result = fn(...values)
    return typeof result === 'number' ? result : Number(result) || null
  } catch {
    return null
  }
}
