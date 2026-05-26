import { useState } from 'react'
import { useStore } from '../store'
import { exportCSV, exportJSON, exportExcel } from '../utils'
import { motion } from 'framer-motion'
import { Download, Copy, CheckCircle2, FileJson, FileSpreadsheet, FileText } from 'lucide-react'
import Papa from 'papaparse'

export default function ExportPage() {
  const { data, fileName } = useStore()
  const [copied, setCopied] = useState(false)
  const [exportName, setExportName] = useState('')

  const baseName = fileName ? fileName.replace(/\.[^.]+$/, '') : 'data'

  const handleExport = (type: 'csv' | 'json' | 'xlsx') => {
    const name = exportName || baseName
    switch (type) {
      case 'csv': exportCSV(data, name); break
      case 'json': exportJSON(data, name); break
      case 'xlsx': exportExcel(data, name); break
    }
  }

  const handleCopyCSV = async () => {
    const csv = Papa.unparse(data)
    await navigator.clipboard.writeText(csv)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (data.length === 0) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-text-muted">No data loaded. Please upload a file first.</p>
      </div>
    )
  }

  return (
    <div className="p-6 h-full overflow-auto">
      <h1 className="text-xl font-semibold text-text-primary flex items-center gap-2 mb-1">
        <Download className="w-5 h-5 text-accent-bright" />
        Export Data
      </h1>
      <p className="text-sm text-text-muted mb-6">Download your processed data</p>

      <div className="max-w-xl space-y-6">
        <div>
          <label className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2 block">Output Filename</label>
          <input
            type="text"
            value={exportName}
            onChange={e => setExportName(e.target.value)}
            placeholder={baseName}
            className="w-full"
          />
        </div>

        <div className="grid grid-cols-1 gap-3">
          {([
            { type: 'csv' as const, label: 'CSV', desc: 'Comma-separated values', icon: FileText, color: 'text-success' },
            { type: 'json' as const, label: 'JSON', desc: 'JavaScript Object Notation', icon: FileJson, color: 'text-accent-bright' },
            { type: 'xlsx' as const, label: 'Excel', desc: 'Microsoft Excel workbook', icon: FileSpreadsheet, color: 'text-warning' },
          ]).map(({ type, label, desc, icon: Icon, color }) => (
            <motion.button
              key={type}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleExport(type)}
              className="flex items-center gap-4 p-4 rounded-lg bg-bg-surface border border-border hover:border-text-dim transition-colors text-left"
            >
              <div className={`w-10 h-10 rounded-md bg-bg-hover flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-text-primary">{label}</div>
                <div className="text-xs text-text-dim">{desc}</div>
              </div>
              <Download className="w-4 h-4 text-text-dim" />
            </motion.button>
          ))}
        </div>

        <div>
          <button
            onClick={handleCopyCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-md border border-border text-sm text-text-secondary hover:bg-bg-hover transition-colors"
          >
            {copied ? <CheckCircle2 className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy as CSV to Clipboard'}
          </button>
        </div>

        <div className="p-4 rounded-lg bg-bg-surface border border-border">
          <h3 className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Preview</h3>
          <div className="text-xs text-text-dim space-y-1">
            <p>{data.length.toLocaleString()} rows × {Object.keys(data[0] || {}).length} columns</p>
            <p>Columns: {Object.keys(data[0] || {}).join(', ')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
