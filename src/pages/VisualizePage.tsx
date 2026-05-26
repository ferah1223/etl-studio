import { useState, useMemo } from 'react'
import { useStore } from '../store'
import { motion } from 'framer-motion'
import { BarChart3 } from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, ScatterChart, Scatter,
  PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

type ChartType = 'line' | 'bar' | 'scatter' | 'pie' | 'area'

const COLORS = ['#5e6ad2', '#7170ff', '#828fff', '#27a644', '#d97706', '#dc2626', '#8b5cf6', '#06b6d4']

export default function VisualizePage() {
  const { data, columns, columnProfiles } = useStore()
  const numCols = columnProfiles.filter(c => c.type === 'number').map(c => c.name)
  const allCols = columns

  const [chartType, setChartType] = useState<ChartType>('bar')
  const [xCol, setXCol] = useState(allCols[0] || '')
  const [yCol, setYCol] = useState(numCols[0] || allCols[1] || '')

  const chartData = useMemo(() => {
    if (!xCol || !yCol) return []
    return data.slice(0, 500).map(row => ({
      x: row[xCol],
      y: typeof row[yCol] === 'number' ? row[yCol] : Number(row[yCol]) || 0,
      name: String(row[xCol]),
    }))
  }, [data, xCol, yCol])

  const pieData = useMemo(() => {
    if (!xCol) return []
    const counts = new Map<string, number>()
    data.forEach(row => {
      const key = String(row[xCol] ?? 'null')
      counts.set(key, (counts.get(key) || 0) + 1)
    })
    return Array.from(counts.entries()).slice(0, 10).map(([name, value]) => ({ name, value }))
  }, [data, xCol])

  if (data.length === 0) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-text-muted">No data loaded. Please upload a file first.</p>
      </div>
    )
  }

  const chartTypes: { id: ChartType; label: string }[] = [
    { id: 'bar', label: 'Bar' },
    { id: 'line', label: 'Line' },
    { id: 'scatter', label: 'Scatter' },
    { id: 'area', label: 'Area' },
    { id: 'pie', label: 'Pie' },
  ]

  return (
    <div className="p-6 h-full flex flex-col overflow-auto">
      <h1 className="text-xl font-semibold text-text-primary flex items-center gap-2 mb-1">
        <BarChart3 className="w-5 h-5 text-accent-bright" />
        Visualize
      </h1>
      <p className="text-sm text-text-muted mb-6">Create interactive charts from your data</p>

      {/* Controls */}
      <div className="flex gap-3 mb-6 flex-wrap items-center">
        <div className="flex gap-1.5">
          {chartTypes.map(t => (
            <button
              key={t.id}
              onClick={() => setChartType(t.id)}
              className={`px-3 py-1.5 rounded-md text-sm transition-colors border ${
                chartType === t.id
                  ? 'border-accent bg-accent/10 text-accent-bright'
                  : 'border-border bg-bg-surface hover:bg-bg-hover text-text-secondary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {chartType !== 'pie' && (
          <>
            <select value={xCol} onChange={e => setXCol(e.target.value)} className="w-40">
              <option value="">X Axis...</option>
              {allCols.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={yCol} onChange={e => setYCol(e.target.value)} className="w-40">
              <option value="">Y Axis...</option>
              {numCols.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </>
        )}
        {chartType === 'pie' && (
          <select value={xCol} onChange={e => setXCol(e.target.value)} className="w-48">
            <option value="">Category column...</option>
            {allCols.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
      </div>

      {/* Chart */}
      <motion.div
        key={`${chartType}-${xCol}-${yCol}`}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex-1 min-h-[400px] p-4 rounded-lg bg-bg-surface border border-border"
      >
        <ResponsiveContainer width="100%" height="100%">
          <>
            {chartType === 'bar' && (
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="x" tick={{ fill: '#8a8f98', fontSize: 11 }} />
                <YAxis tick={{ fill: '#8a8f98', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#191a1b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, fontSize: 12 }}
                  labelStyle={{ color: '#f7f8f8' }}
                />
                <Bar dataKey="y" fill="#5e6ad2" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
            {chartType === 'line' && (
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="x" tick={{ fill: '#8a8f98', fontSize: 11 }} />
                <YAxis tick={{ fill: '#8a8f98', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#191a1b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, fontSize: 12 }}
                  labelStyle={{ color: '#f7f8f8' }}
                />
                <Line type="monotone" dataKey="y" stroke="#5e6ad2" strokeWidth={2} dot={{ r: 3, fill: '#5e6ad2' }} />
              </LineChart>
            )}
            {chartType === 'scatter' && (
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="x" tick={{ fill: '#8a8f98', fontSize: 11 }} />
                <YAxis dataKey="y" tick={{ fill: '#8a8f98', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#191a1b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, fontSize: 12 }}
                />
                <Scatter data={chartData} fill="#5e6ad2" />
              </ScatterChart>
            )}
            {chartType === 'area' && (
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="x" tick={{ fill: '#8a8f98', fontSize: 11 }} />
                <YAxis tick={{ fill: '#8a8f98', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#191a1b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, fontSize: 12 }}
                  labelStyle={{ color: '#f7f8f8' }}
                />
                <Area type="monotone" dataKey="y" stroke="#5e6ad2" fill="#5e6ad2" fillOpacity={0.15} />
              </AreaChart>
            )}
            {chartType === 'pie' && (
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius="80%" dataKey="value" label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#191a1b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: '#8a8f98' }} />
              </PieChart>
            )}
          </>
        </ResponsiveContainer>
      </motion.div>
    </div>
  )
}
