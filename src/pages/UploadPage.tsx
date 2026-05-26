import { useState, useCallback } from 'react'
import { useStore, type Row } from '../store'
import { parseFile, formatFileSize } from '../utils'
import { motion } from 'framer-motion'
import { Upload as UploadIcon, FileText, CheckCircle2, AlertCircle } from 'lucide-react'

export default function UploadPage() {
  const { setData, addPipelineStep, setCurrentPage, data, fileName, fileSize, columnProfiles } = useStore()
  const [dragOver, setDragOver] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = useCallback(async (file: File) => {
    setLoading(true)
    setError('')
    try {
      const parsed = await parseFile(file)
      setData(parsed, file.name, file.size)
      addPipelineStep({
        type: 'upload',
        label: 'Upload File',
        description: `${file.name} (${formatFileSize(file.size)})`,
        data: { fileName: file.name },
      })
      setCurrentPage('preview')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse file')
    } finally {
      setLoading(false)
    }
  }, [setData, addPipelineStep, setCurrentPage])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const onFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  return (
    <div className="p-6 h-full flex flex-col">
      <h1 className="text-xl font-semibold text-text-primary mb-1">Upload Data</h1>
      <p className="text-sm text-text-muted mb-6">Import CSV, JSON, Excel, or TSV files to get started</p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-lg transition-all cursor-pointer ${
          dragOver ? 'border-accent-bright bg-accent/5' : 'border-border hover:border-text-dim'
        }`}
      >
        <input
          type="file"
          accept=".csv,.tsv,.json,.xlsx,.xls"
          onChange={onFileInput}
          className="hidden"
          id="file-input"
        />
        <label htmlFor="file-input" className="flex flex-col items-center gap-4 cursor-pointer p-8">
          {loading ? (
            <div className="w-12 h-12 border-2 border-accent-bright border-t-transparent rounded-full animate-spin" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
              <UploadIcon className="w-7 h-7 text-accent-bright" />
            </div>
          )}
          <div className="text-center">
            <p className="text-text-primary font-medium">
              {loading ? 'Processing...' : 'Drop file here or click to browse'}
            </p>
            <p className="text-text-dim text-sm mt-1">Supports CSV, TSV, JSON, Excel (.xlsx)</p>
          </div>
        </label>
      </motion.div>

      {error && (
        <div className="mt-4 p-3 rounded-md bg-danger/10 text-danger text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {data.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          <h2 className="text-sm font-medium text-text-primary mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-success" />
            File Loaded
          </h2>
          <div className="grid grid-cols-4 gap-3">
            <StatCard icon={<FileText className="w-4 h-4" />} label="File" value={fileName} />
            <StatCard label="Rows" value={data.length.toLocaleString()} />
            <StatCard label="Columns" value={String(columnProfiles.length)} />
            <StatCard label="Size" value={formatFileSize(fileSize)} />
          </div>

          <h3 className="text-sm font-medium text-text-primary mt-5 mb-2">Column Profiles</h3>
          <div className="grid grid-cols-3 gap-2">
            {columnProfiles.map(col => (
              <div key={col.name} className="p-2.5 rounded-md bg-bg-surface border border-border">
                <div className="text-xs font-medium text-text-primary font-mono">{col.name}</div>
                <div className="flex gap-2 mt-1 text-xs text-text-dim">
                  <span className="px-1.5 py-0.5 rounded bg-accent/10 text-accent-bright">{col.type}</span>
                  <span>{col.nullCount} nulls</span>
                  <span>{col.uniqueCount} unique</span>
                </div>
                {col.type === 'number' && col.mean !== undefined && (
                  <div className="text-xs text-text-dim mt-1">
                    mean: {col.mean.toFixed(2)} · median: {col.median?.toFixed(2)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

function StatCard({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div className="p-3 rounded-md bg-bg-surface border border-border">
      <div className="flex items-center gap-1.5 text-text-dim text-xs mb-1">
        {icon}
        {label}
      </div>
      <div className="text-text-primary font-medium text-sm font-mono truncate">{value}</div>
    </div>
  )
}
