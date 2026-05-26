import { useState } from 'react'
import { useStore, type Row } from '../store'
import { evaluateExpression } from '../utils'
import { motion } from 'framer-motion'
import { ArrowRightLeft, Plus, Filter, ArrowUpDown, Columns3, Calculator } from 'lucide-react'

type TabType = 'filter' | 'select' | 'calculate' | 'sort' | 'group'

export default function TransformPage() {
  const { data, columns, applyData } = useStore()
  const [tab, setTab] = useState<TabType>('filter')

  // Filter state
  const [filterCol, setFilterCol] = useState('')
  const [filterOp, setFilterOp] = useState('equals')
  const [filterVal, setFilterVal] = useState('')

  // Select state
  const [selectedCols, setSelectedCols] = useState<string[]>([...columns])

  // Calculate state
  const [newColName, setNewColName] = useState('')
  const [expression, setExpression] = useState('')

  // Sort state
  const [sortCol, setSortCol] = useState('')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  // Group state
  const [groupCol, setGroupCol] = useState('')
  const [aggCol, setAggCol] = useState('')
  const [aggFunc, setAggFunc] = useState<'sum' | 'mean' | 'min' | 'max' | 'count'>('sum')

  const toggleCol = (col: string) => {
    setSelectedCols(prev =>
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    )
  }

  const applyFilter = () => {
    if (!filterCol) return
    const newData = data.filter(row => {
      const val = row[filterCol]
      const comp = filterVal
      switch (filterOp) {
        case 'equals': return String(val) === comp
        case 'not-equals': return String(val) !== comp
        case 'contains': return String(val).toLowerCase().includes(comp.toLowerCase())
        case 'greater': return Number(val) > Number(comp)
        case 'less': return Number(val) < Number(comp)
        case 'is-null': return val === null || val === '' || val === undefined
        case 'is-not-null': return val !== null && val !== '' && val !== undefined
        default: return true
      }
    })
    applyData(newData, {
      type: 'transform',
      label: 'Filter',
      description: `${filterCol} ${filterOp} "${filterVal}"`,
      data: { filterCol, filterOp, filterVal },
    })
  }

  const applySelect = () => {
    if (selectedCols.length === 0) return
    const newData = data.map(row => {
      const newRow: Row = {}
      selectedCols.forEach(col => { newRow[col] = row[col] })
      return newRow
    })
    applyData(newData, {
      type: 'transform',
      label: 'Select Columns',
      description: `Kept ${selectedCols.length} columns`,
      data: { columns: selectedCols },
    })
  }

  const applyCalculate = () => {
    if (!newColName || !expression) return
    const newData = data.map(row => ({
      ...row,
      [newColName]: evaluateExpression(expression, row),
    }))
    applyData(newData, {
      type: 'transform',
      label: 'Calculate',
      description: `${newColName} = ${expression}`,
      data: { newColName, expression },
    })
    setNewColName('')
    setExpression('')
  }

  const applySort = () => {
    if (!sortCol) return
    const sorted = [...data].sort((a, b) => {
      const va = a[sortCol], vb = b[sortCol]
      if (va === vb) return 0
      if (va === null || va === undefined) return 1
      if (vb === null || vb === undefined) return -1
      const cmp = String(va).localeCompare(String(vb), undefined, { numeric: true })
      return sortDir === 'asc' ? cmp : -cmp
    })
    applyData(sorted, {
      type: 'transform',
      label: 'Sort',
      description: `${sortCol} ${sortDir}`,
      data: { sortCol, sortDir },
    })
  }

  const applyGroup = () => {
    if (!groupCol || !aggCol) return
    const groups = new Map<string, Row[]>()
    data.forEach(row => {
      const key = String(row[groupCol] ?? 'null')
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(row)
    })

    const newData: Row[] = []
    groups.forEach((rows, key) => {
      const values = rows.map(r => Number(r[aggCol])).filter(n => !isNaN(n))
      let result: number
      switch (aggFunc) {
        case 'sum': result = values.reduce((a, b) => a + b, 0); break
        case 'mean': result = values.reduce((a, b) => a + b, 0) / values.length; break
        case 'min': result = Math.min(...values); break
        case 'max': result = Math.max(...values); break
        case 'count': result = values.length; break
        default: result = 0
      }
      newData.push({ [groupCol]: key, [`${aggFunc}_${aggCol}`]: result })
    })

    applyData(newData, {
      type: 'transform',
      label: 'Group By',
      description: `${groupCol} → ${aggFunc}(${aggCol})`,
      data: { groupCol, aggCol, aggFunc },
    })
  }

  if (data.length === 0) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-text-muted">No data loaded. Please upload a file first.</p>
      </div>
    )
  }

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'filter', label: 'Filter', icon: <Filter className="w-4 h-4" /> },
    { id: 'select', label: 'Select', icon: <Columns3 className="w-4 h-4" /> },
    { id: 'calculate', label: 'Calculate', icon: <Calculator className="w-4 h-4" /> },
    { id: 'sort', label: 'Sort', icon: <ArrowUpDown className="w-4 h-4" /> },
    { id: 'group', label: 'Group By', icon: <ArrowRightLeft className="w-4 h-4" /> },
  ]

  return (
    <div className="p-6 h-full overflow-auto">
      <h1 className="text-xl font-semibold text-text-primary flex items-center gap-2 mb-1">
        <ArrowRightLeft className="w-5 h-5 text-accent-bright" />
        Transform Data
      </h1>
      <p className="text-sm text-text-muted mb-6">Filter, select, calculate, sort, and aggregate</p>

      <div className="flex gap-2 mb-6">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors border ${
              tab === t.id
                ? 'border-accent bg-accent/10 text-accent-bright'
                : 'border-border bg-bg-surface hover:bg-bg-hover text-text-secondary'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-lg bg-bg-surface border border-border"
      >
        {tab === 'filter' && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-text-primary">Filter Rows</h3>
            <div className="flex gap-2">
              <select value={filterCol} onChange={e => setFilterCol(e.target.value)} className="flex-1">
                <option value="">Select column...</option>
                {columns.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={filterOp} onChange={e => setFilterOp(e.target.value)} className="w-36">
                <option value="equals">Equals</option>
                <option value="not-equals">Not Equals</option>
                <option value="contains">Contains</option>
                <option value="greater">Greater Than</option>
                <option value="less">Less Than</option>
                <option value="is-null">Is Null</option>
                <option value="is-not-null">Is Not Null</option>
              </select>
              {!['is-null', 'is-not-null'].includes(filterOp) && (
                <input
                  type="text"
                  value={filterVal}
                  onChange={e => setFilterVal(e.target.value)}
                  placeholder="Value..."
                  className="flex-1"
                />
              )}
              <button onClick={applyFilter} className="px-4 py-2 rounded-md bg-accent text-white text-sm hover:bg-accent-hover">
                Apply
              </button>
            </div>
          </div>
        )}

        {tab === 'select' && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-text-primary">Select & Reorder Columns</h3>
            <div className="flex flex-wrap gap-1.5">
              {columns.map(col => (
                <button
                  key={col}
                  onClick={() => toggleCol(col)}
                  className={`px-2.5 py-1 rounded text-xs font-mono transition-colors border ${
                    selectedCols.includes(col)
                      ? 'border-accent bg-accent/10 text-accent-bright'
                      : 'border-border bg-bg-hover text-text-dim'
                  }`}
                >
                  {col}
                </button>
              ))}
            </div>
            <button onClick={applySelect} className="px-4 py-2 rounded-md bg-accent text-white text-sm hover:bg-accent-hover">
              Apply ({selectedCols.length} columns)
            </button>
          </div>
        )}

        {tab === 'calculate' && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-text-primary">Add Calculated Column</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newColName}
                onChange={e => setNewColName(e.target.value)}
                placeholder="New column name..."
                className="w-48"
              />
              <input
                type="text"
                value={expression}
                onChange={e => setExpression(e.target.value)}
                placeholder="Expression (e.g., price * quantity)..."
                className="flex-1 font-mono"
              />
              <button onClick={applyCalculate} className="px-4 py-2 rounded-md bg-accent text-white text-sm hover:bg-accent-hover">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-text-dim">
              Available columns: {columns.map(c => <code key={c} className="px-1 py-0.5 bg-bg-hover rounded">{c}</code>)}
            </div>
          </div>
        )}

        {tab === 'sort' && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-text-primary">Sort Data</h3>
            <div className="flex gap-2">
              <select value={sortCol} onChange={e => setSortCol(e.target.value)} className="flex-1">
                <option value="">Select column...</option>
                {columns.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={sortDir} onChange={e => setSortDir(e.target.value as 'asc' | 'desc')} className="w-32">
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
              <button onClick={applySort} className="px-4 py-2 rounded-md bg-accent text-white text-sm hover:bg-accent-hover">
                Apply
              </button>
            </div>
          </div>
        )}

        {tab === 'group' && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-text-primary">Group & Aggregate</h3>
            <div className="flex gap-2">
              <select value={groupCol} onChange={e => setGroupCol(e.target.value)} className="flex-1">
                <option value="">Group by...</option>
                {columns.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={aggFunc} onChange={e => setAggFunc(e.target.value as typeof aggFunc)} className="w-28">
                <option value="sum">Sum</option>
                <option value="mean">Mean</option>
                <option value="min">Min</option>
                <option value="max">Max</option>
                <option value="count">Count</option>
              </select>
              <select value={aggCol} onChange={e => setAggCol(e.target.value)} className="flex-1">
                <option value="">Aggregate column...</option>
                {columns.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <button onClick={applyGroup} className="px-4 py-2 rounded-md bg-accent text-white text-sm hover:bg-accent-hover">
                Apply
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
