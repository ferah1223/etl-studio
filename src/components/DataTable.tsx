import { useMemo, useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table'
import { useStore } from '../store'
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'

export default function DataTable() {
  const { data, columns } = useStore()
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const tableColumns = useMemo(() =>
    columns.map(col => ({
      accessorKey: col,
      header: ({ column }: { column: { getIsSorted: () => string | false, toggleSorting: (desc?: boolean) => void } }) => (
        <button
          className="flex items-center gap-1 text-text-muted hover:text-text-primary text-xs font-medium"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          {col}
          {column.getIsSorted() === 'asc' ? <ArrowUp className="w-3 h-3" /> :
           column.getIsSorted() === 'desc' ? <ArrowDown className="w-3 h-3" /> :
           <ArrowUpDown className="w-3 h-3 opacity-30" />}
        </button>
      ),
      cell: ({ getValue }: { getValue: () => unknown }) => {
        const val = getValue()
        if (val === null || val === undefined || val === '') return <span className="text-text-dim italic">null</span>
        return <span className="font-mono text-xs">{String(val)}</span>
      },
    })),
    [columns]
  )

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: { sorting, columnFilters, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  if (data.length === 0) return null

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-border">
        <input
          type="text"
          placeholder="Search all columns..."
          value={globalFilter}
          onChange={e => setGlobalFilter(e.target.value)}
          className="w-64 text-sm"
        />
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-bg-panel">
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id}>
                {hg.headers.map(header => (
                  <th key={header.id} className="px-3 py-2 text-left border-b border-border font-medium">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row, i) => (
              <tr key={row.id} className={`hover:bg-bg-hover transition-colors ${i % 2 === 0 ? '' : 'bg-white/[0.01]'}`}>
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-3 py-1.5 border-b border-border-subtle whitespace-nowrap">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-2 border-t border-border text-xs text-text-dim">
        Showing {table.getFilteredRowModel().rows.length} of {data.length} rows
      </div>
    </div>
  )
}
