import { useStore } from '../store'
import DataTable from '../components/DataTable'
import { motion } from 'framer-motion'
import { Database, Type, Hash, Calendar, ToggleLeft, AlertCircle } from 'lucide-react'

const typeIcons: Record<string, React.ReactNode> = {
  string: <Type className="w-3.5 h-3.5" />,
  number: <Hash className="w-3.5 h-3.5" />,
  date: <Calendar className="w-3.5 h-3.5" />,
  boolean: <ToggleLeft className="w-3.5 h-3.5" />,
  null: <AlertCircle className="w-3.5 h-3.5" />,
}

export default function PreviewPage() {
  const { data, columnProfiles, fileName } = useStore()

  if (data.length === 0) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-text-muted">No data loaded. Please upload a file first.</p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border">
        <h1 className="text-xl font-semibold text-text-primary flex items-center gap-2">
          <Database className="w-5 h-5 text-accent-bright" />
          Data Preview
        </h1>
        <p className="text-sm text-text-muted mt-1">{fileName} · {data.length.toLocaleString()} rows</p>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Column sidebar */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-56 border-r border-border overflow-y-auto shrink-0"
        >
          <div className="p-3">
            <h3 className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Columns</h3>
            <div className="space-y-1">
              {columnProfiles.map(col => (
                <div key={col.name} className="px-2 py-1.5 rounded hover:bg-bg-hover transition-colors cursor-default">
                  <div className="flex items-center gap-1.5">
                    <span className="text-text-dim">{typeIcons[col.type]}</span>
                    <span className="text-xs font-mono text-text-primary truncate">{col.name}</span>
                  </div>
                  <div className="flex gap-2 mt-0.5 text-xs text-text-dim ml-5">
                    <span>{col.nullCount} null</span>
                    <span>{col.uniqueCount} uniq</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Table */}
        <div className="flex-1 overflow-hidden">
          <DataTable />
        </div>
      </div>
    </div>
  )
}
