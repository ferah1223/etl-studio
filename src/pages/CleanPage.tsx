import { useState } from 'react'
import { useStore, type Row } from '../store'
import { motion } from 'framer-motion'
import { Sparkles, Trash2, Copy, RefreshCw } from 'lucide-react'

type CleanAction = 'drop-nulls' | 'fill-mean' | 'fill-median' | 'fill-mode' | 'fill-constant' | 'remove-duplicates'

export default function CleanPage() {
  const { data, columns, columnProfiles, applyData, resetData } = useStore()
  const [selectedColumns, setSelectedColumns] = useState<string[]>([])
  const [action, setAction] = useState<CleanAction>('drop-nulls')
  const [constantValue, setConstantValue] = useState('')
  const [preview, setPreview] = useState<{ before: number; after: number } | null>(null)

  const columnsWithNulls = columnProfiles.filter(c => c.nullCount > 0)
  const hasDuplicates = data.length !== new Set(data.map(r => JSON.stringify(r))).size

  const toggleColumn = (col: string) => {
    setSelectedColumns(prev =>
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    )
  }

  const selectAllNullColumns = () => {
    setSelectedColumns(columnsWithNulls.map(c => c.name))
  }

  const applyClean = () => {
    let newData: Row[] = [...data]
    let description = ''

    if (action === 'remove-duplicates') {
      const seen = new Set<string>()
      newData = data.filter(row => {
        const key = JSON.stringify(row)
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      description = `Removed ${data.length - newData.length} duplicate rows`
    } else if (selectedColumns.length > 0) {
      const targetCols = selectedColumns.filter(c => columns.includes(c))

      if (action === 'drop-nulls') {
        newData = data.filter(row =>
          targetCols.every(col => row[col] !== null && row[col] !== '' && row[col] !== undefined)
        )
        description = `Dropped nulls in ${targetCols.join(', ')} (${data.length - newData.length} rows removed)`
      } else {
        const profiles = columnProfiles.filter(c => targetCols.includes(c.name))
        const fillValues: Record<string, string | number | boolean> = {}

        profiles.forEach(p => {
          if (action === 'fill-mean' && p.mean !== undefined) fillValues[p.name] = p.mean
          else if (action === 'fill-median' && p.median !== undefined) fillValues[p.name] = p.median
          else if (action === 'fill-mode' && p.mode !== undefined) fillValues[p.name] = p.mode
          else if (action === 'fill-constant') fillValues[p.name] = constantValue
        })

        newData = data.map(row => {
          const newRow = { ...row }
          targetCols.forEach(col => {
            if (newRow[col] === null || newRow[col] === '' || newRow[col] === undefined) {
              newRow[col] = fillValues[col] ?? null
            }
          })
          return newRow
        })
        const label = action.replace('fill-', '').replace('-', ' ')
        description = `Filled nulls with ${label} in ${targetCols.join(', ')}`
      }
    } else {
      return
    }

    setPreview({ before: data.length, after: newData.length })
    applyData(newData, {
      type: 'clean',
      label: 'Clean Data',
      description,
      data: { action, columns: selectedColumns },
    })
  }

  const undoClean = () => {
    resetData()
    setPreview(null)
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
        <Sparkles className="w-5 h-5 text-accent-bright" />
        Clean Data
      </h1>
      <p className="text-sm text-text-muted mb-6">Handle missing values and remove duplicates</p>

      <div className="grid grid-cols-2 gap-6">
        {/* Left: Options */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Action */}
          <div>
            <label className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2 block">Action</label>
            <div className="grid grid-cols-2 gap-2">
              {([
                ['drop-nulls', 'Drop Null Rows', Trash2],
                ['fill-mean', 'Fill with Mean', RefreshCw],
                ['fill-median', 'Fill with Median', RefreshCw],
                ['fill-mode', 'Fill with Mode', RefreshCw],
                ['fill-constant', 'Fill with Value', RefreshCw],
                ['remove-duplicates', 'Remove Duplicates', Copy],
              ] as const).map(([val, label, Icon]) => (
                <button
                  key={val}
                  onClick={() => setAction(val)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors border ${
                    action === val
                      ? 'border-accent bg-accent/10 text-accent-bright'
                      : 'border-border bg-bg-surface hover:bg-bg-hover text-text-secondary'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {action === 'fill-constant' && (
            <div>
              <label className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2 block">Constant Value</label>
              <input
                type="text"
                value={constantValue}
                onChange={e => setConstantValue(e.target.value)}
                placeholder="Enter fill value..."
                className="w-full"
              />
            </div>
          )}

          {action !== 'remove-duplicates' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-text-muted uppercase tracking-wider">Columns</label>
                <button onClick={selectAllNullColumns} className="text-xs text-accent-bright hover:text-accent-hover">
                  Select columns with nulls
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {columns.map(col => {
                  const profile = columnProfiles.find(p => p.name === col)
                  const hasNulls = (profile?.nullCount ?? 0) > 0
                  return (
                    <button
                      key={col}
                      onClick={() => toggleColumn(col)}
                      className={`px-2 py-1 rounded text-xs font-mono transition-colors border ${
                        selectedColumns.includes(col)
                          ? 'border-accent bg-accent/10 text-accent-bright'
                          : hasNulls
                            ? 'border-border bg-bg-surface hover:bg-bg-hover text-text-secondary'
                            : 'border-border bg-bg-surface text-text-dim'
                      }`}
                    >
                      {col}
                      {hasNulls && <span className="ml-1 text-warning">{profile?.nullCount}</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={applyClean}
              className="px-4 py-2 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
            >
              Apply
            </button>
            {preview && (
              <button
                onClick={undoClean}
                className="px-4 py-2 rounded-md border border-border text-text-secondary text-sm hover:bg-bg-hover transition-colors"
              >
                Undo
              </button>
            )}
          </div>

          {preview && (
            <div className="p-3 rounded-md bg-success/10 text-success text-sm">
              ✓ Rows: {preview.before.toLocaleString()} → {preview.after.toLocaleString()}
            </div>
          )}
        </motion.div>

        {/* Right: Summary */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div>
            <h3 className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Data Quality</h3>
            <div className="p-4 rounded-md bg-bg-surface border border-border space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Total Rows</span>
                <span className="text-text-primary font-mono">{data.length.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Total Columns</span>
                <span className="text-text-primary font-mono">{columns.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Columns with Nulls</span>
                <span className={`font-mono ${columnsWithNulls.length > 0 ? 'text-warning' : 'text-success'}`}>
                  {columnsWithNulls.length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Duplicate Rows</span>
                <span className={`font-mono ${hasDuplicates ? 'text-warning' : 'text-success'}`}>
                  {hasDuplicates ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </div>

          {columnsWithNulls.length > 0 && (
            <div>
              <h3 className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Columns with Missing Values</h3>
              <div className="space-y-1">
                {columnsWithNulls.map(col => (
                  <div key={col.name} className="flex justify-between text-sm px-3 py-2 rounded bg-bg-surface border border-border">
                    <span className="font-mono text-text-primary">{col.name}</span>
                    <span className="text-warning">{col.nullCount} nulls ({((col.nullCount / data.length) * 100).toFixed(1)}%)</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
