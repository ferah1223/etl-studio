import { useStore } from '../store'
import { motion } from 'framer-motion'
import {
  Upload, Eye, Sparkles, ArrowRightLeft, BarChart3, Download,
  Undo2, Redo2, Moon, Sun, Layers
} from 'lucide-react'
import type { ReactNode } from 'react'

const navItems = [
  { id: 'upload' as const, label: 'Upload', icon: Upload },
  { id: 'preview' as const, label: 'Preview', icon: Eye },
  { id: 'clean' as const, label: 'Clean', icon: Sparkles },
  { id: 'transform' as const, label: 'Transform', icon: ArrowRightLeft },
  { id: 'visualize' as const, label: 'Visualize', icon: BarChart3 },
  { id: 'export' as const, label: 'Export', icon: Download },
]

export default function Layout({ children }: { children: ReactNode }) {
  const { currentPage, setCurrentPage, isDarkMode, toggleDarkMode,
    data, columns, fileName, pipeline, pipelineIndex, undo, redo } = useStore()

  const hasData = data.length > 0

  return (
    <div className="h-screen flex flex-col bg-bg-deep">
      {/* Top Bar */}
      <header className="h-12 flex items-center justify-between px-4 border-b border-border bg-bg-panel shrink-0">
        <div className="flex items-center gap-3">
          <Layers className="w-5 h-5 text-accent-bright" />
          <span className="font-semibold text-text-primary text-sm">ETL Studio</span>
          {fileName && (
            <span className="text-xs text-text-muted ml-2">
              {fileName} · {data.length.toLocaleString()} rows × {columns.length} cols
            </span>
          )}
        </div>
        <button
          onClick={toggleDarkMode}
          className="p-1.5 rounded-md hover:bg-bg-hover text-text-muted transition-colors"
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-56 bg-bg-panel border-r border-border flex flex-col shrink-0">
          <nav className="p-2 space-y-0.5">
            {navItems.map(item => {
              const Icon = item.icon
              const active = currentPage === item.id
              const disabled = item.id !== 'upload' && !hasData
              return (
                <button
                  key={item.id}
                  onClick={() => !disabled && setCurrentPage(item.id)}
                  disabled={disabled}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                    active
                      ? 'bg-accent/10 text-accent-bright'
                      : disabled
                        ? 'text-text-dim cursor-not-allowed'
                        : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Pipeline */}
          {hasData && pipeline.length > 0 && (
            <div className="flex-1 border-t border-border overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-xs font-medium text-text-muted uppercase tracking-wider">Pipeline</span>
                <div className="flex gap-1">
                  <button
                    onClick={undo}
                    disabled={pipelineIndex <= 0}
                    className="p-1 rounded hover:bg-bg-hover disabled:opacity-30 text-text-muted"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={redo}
                    disabled={pipelineIndex >= pipeline.length - 1}
                    className="p-1 rounded hover:bg-bg-hover disabled:opacity-30 text-text-muted"
                  >
                    <Redo2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
                {pipeline.map((step, i) => (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`px-2 py-1.5 rounded text-xs ${
                      i <= pipelineIndex
                        ? 'bg-accent/5 text-text-secondary'
                        : 'text-text-dim line-through'
                    }`}
                  >
                    <div className="font-medium">{step.label}</div>
                    <div className="text-text-dim mt-0.5">{step.description}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>

      {/* Status Bar */}
      <footer className="h-6 flex items-center px-4 border-t border-border bg-bg-panel text-xs text-text-dim shrink-0 gap-4">
        {hasData ? (
          <>
            <span>Rows: {data.length.toLocaleString()}</span>
            <span>Columns: {columns.length}</span>
            <span>Pipeline: {pipeline.length} steps</span>
          </>
        ) : (
          <span>Ready</span>
        )}
      </footer>
    </div>
  )
}
