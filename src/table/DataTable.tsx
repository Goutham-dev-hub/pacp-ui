import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type PaginationState,
  type SortingState,
} from '@tanstack/react-table'
import { Empty, Icon, downloadFile } from '../components'

export interface DataColumn<T> {
  id: string
  header: string
  value?: (row: T) => string | number
  cell?: (row: T) => ReactNode
  filter?: 'text' | 'select' | 'number' | false
  options?: string[]
  sortable?: boolean
}
interface DataTableProps<T> {
  data: T[]
  columns: DataColumn<T>[]
  label: string
  noun?: string
  pageSize?: number
  rowId?: (row: T, index: number) => string
  exportFile?: string
  exportLabel?: string
}
export function DataTable<T>({
  data,
  columns,
  label,
  noun = 'records',
  pageSize = 10,
  rowId,
  exportFile,
  exportLabel = 'Export CSV',
}: DataTableProps<T>) {
  const [filters, setFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize })
  const [open, setOpen] = useState<string | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const definitions = useMemo<ColumnDef<T, unknown>[]>(
    () =>
      columns.map((spec) => ({
        id: spec.id,
        header: spec.header,
        accessorFn: spec.value,
        enableSorting: !!spec.value && spec.sortable !== false,
        enableColumnFilter: !!spec.value && spec.filter !== false,
        filterFn: (row, id, value: unknown) => {
          const actual = row.getValue<unknown>(id)
          if (spec.filter === 'select') {
            const selected = Array.isArray(value) ? (value as string[]) : []
            return (
              !selected.length ||
              String(actual ?? '')
                .split(',')
                .map((v) => v.trim())
                .some((v) => selected.includes(v))
            )
          }
          if (spec.filter === 'number') {
            const range = value as { min?: string; max?: string }
            return (
              (!range?.min || Number(actual) >= Number(range.min)) &&
              (!range?.max || Number(actual) <= Number(range.max))
            )
          }
          return String(actual ?? '')
            .toLocaleLowerCase()
            .includes(
              String(value ?? '')
                .trim()
                .toLocaleLowerCase(),
            )
        },
        cell: (context) =>
          spec.cell ? spec.cell(context.row.original) : String(context.getValue() ?? ''),
      })),
    [columns],
  )
  const table = useReactTable({
    data,
    columns: definitions,
    state: { columnFilters: filters, sorting, pagination },
    onColumnFiltersChange: (updater) => {
      setFilters(updater)
      setPagination((current) => ({ ...current, pageIndex: 0 }))
    },
    onSortingChange: (updater) => {
      setSorting(updater)
      setPagination((current) => ({ ...current, pageIndex: 0 }))
    },
    onPaginationChange: setPagination,
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: rowId,
  })
  useEffect(() => {
    setPagination((current) => (current.pageIndex ? { ...current, pageIndex: 0 } : current))
  }, [data])
  const filtered = table.getPrePaginationRowModel().rows
  const active = columns.find((c) => c.id === open)
  const close = (restoreFocus = false) => {
    setOpen(null)
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true })
  }
  return (
    <div className="data-table">
      <div className="table-scroll">
        <table aria-label={label}>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const column = header.column
                  const spec = columns.find((c) => c.id === column.id)!
                  const sorted = column.getIsSorted()
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sorted === 'asc'
                          ? 'ascending'
                          : sorted === 'desc'
                            ? 'descending'
                            : undefined
                      }
                    >
                      <div className="column-heading">
                        {column.getCanSort() ? (
                          <button
                            className="column-sort"
                            aria-label={`Sort by ${spec.header}`}
                            onClick={column.getToggleSortingHandler()}
                          >
                            {spec.header}
                            <span
                              className={sorted ? 'sort-indicator is-sorted' : 'sort-indicator'}
                            >
                              {sorted ? (
                                sorted === 'asc' ? (
                                  '↑'
                                ) : (
                                  '↓'
                                )
                              ) : (
                                <Icon name="sort" size={12} />
                              )}
                            </span>
                          </button>
                        ) : (
                          <span>{spec.header}</span>
                        )}
                        {column.getCanFilter() && (
                          <button
                            className={`column-filter ${column.getIsFiltered() ? 'is-filtered' : ''}`}
                            aria-label={`Filter ${spec.header}`}
                            title={`Filter ${spec.header}`}
                            aria-haspopup="dialog"
                            aria-expanded={open === spec.id}
                            onClick={(event) => {
                              const next = open === spec.id ? null : spec.id
                              triggerRef.current = event.currentTarget
                              setOpen(next)
                            }}
                          >
                            <Icon name="filter" size={13} />
                            {column.getIsFiltered() && <i />}
                          </button>
                        )}
                      </div>
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && (
        <Empty
          message={
            filters.length
              ? 'Adjust a column filter or clear filters to see more results.'
              : 'There are no records to display.'
          }
        />
      )}
      <div className="table-footer">
        <div className="table-result-summary" role="status">
          <span>
            {filtered.length ? pagination.pageIndex * pagination.pageSize + 1 : 0}–
            {Math.min((pagination.pageIndex + 1) * pagination.pageSize, filtered.length)} of{' '}
            {filtered.length} {noun}
          </span>
          {filters.length > 0 && (
            <button className="clear-table-filters" onClick={() => table.resetColumnFilters()}>
              Clear filters ({filters.length})
            </button>
          )}
        </div>
        <div className="table-footer-actions">
          {exportFile && (
            <button
              className="table-export"
              onClick={() => {
                const exportColumns = columns.filter((c) => c.value)
                const escape = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`
                downloadFile(
                  exportFile,
                  [
                    exportColumns.map((c) => escape(c.header)).join(','),
                    ...filtered.map((row) =>
                      exportColumns.map((c) => escape(c.value!(row.original))).join(','),
                    ),
                  ].join('\n'),
                )
              }}
            >
              <Icon name="download" size={14} />
              {exportLabel}
            </button>
          )}
          {data.length > pageSize && (
            <div className="pagination">
              <button
                className="icon-button"
                aria-label="Previous page"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <Icon name="back" size={16} />
              </button>
              <span>
                Page {pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
              </span>
              <button
                className="icon-button"
                aria-label="Next page"
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                <Icon name="arrow" size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
      {active && triggerRef.current && (
        <ColumnFilter
          key={active.id}
          column={table.getColumn(active.id)!}
          spec={active}
          data={data}
          trigger={triggerRef.current}
          close={close}
        />
      )}
    </div>
  )
}

function ColumnFilter<T>({
  column,
  spec,
  data,
  trigger,
  close,
}: {
  column: Column<T, unknown>
  spec: DataColumn<T>
  data: T[]
  trigger: HTMLButtonElement
  close: (restore?: boolean) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ top: 0, left: 0, maxHeight: 350 })
  const [search, setSearch] = useState('')
  const filter = column.getFilterValue()
  const selected = Array.isArray(filter) ? (filter as string[]) : []
  const range = (filter || {}) as { min?: string; max?: string }
  const options = useMemo(
    () =>
      [
        ...new Set(
          spec.options ||
            data.flatMap((row) =>
              String(spec.value?.(row) ?? '')
                .split(',')
                .map((v) => v.trim()),
            ),
        ),
      ]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    [spec, data],
  )
  const reposition = useCallback(() => {
    const rect = trigger.getBoundingClientRect()
    const pane = trigger.closest('.content-scroll')?.getBoundingClientRect()
    const top = (pane?.top || 0) + 12
    const bottom = (pane?.bottom || innerHeight) - 12
    if (
      rect.bottom < top ||
      rect.top > bottom ||
      rect.right < (pane?.left || 0) ||
      rect.left > (pane?.right || innerWidth)
    ) {
      close()
      return
    }
    const height = Math.min(350, bottom - top)
    const below = bottom - rect.bottom - 8
    const above = rect.top - top - 8
    const useBelow = below >= Math.min(height, 260) || below >= above
    const maxHeight = Math.max(80, Math.min(height, useBelow ? below : above))
    setPosition({
      left: Math.max(12, Math.min(rect.right - 260, innerWidth - 272)),
      top: useBelow ? rect.bottom + 8 : Math.max(top, rect.top - maxHeight - 8),
      maxHeight,
    })
  }, [trigger, close])
  useLayoutEffect(() => {
    reposition()
  }, [reposition])
  useLayoutEffect(() => {
    ref.current?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true })
  }, [trigger])
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !ref.current?.contains(event.target) &&
        !trigger.contains(event.target)
      )
        close()
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        close(true)
      }
    }
    const scroll = (event: Event) => {
      if (event.target instanceof Node && ref.current?.contains(event.target)) return
      reposition()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape, true)
    document.addEventListener('scroll', scroll, true)
    window.addEventListener('resize', scroll)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape, true)
      document.removeEventListener('scroll', scroll, true)
      window.removeEventListener('resize', scroll)
    }
  }, [trigger, close, reposition])
  return createPortal(
    <div
      className="column-filter-menu"
      role="dialog"
      aria-label={`Filter ${spec.header}`}
      ref={ref}
      style={position}
    >
      <div className="filter-menu-heading">
        <strong>Filter {spec.header}</strong>
        <button aria-label="Close column filter" onClick={() => close(true)}>
          <Icon name="close" size={14} />
        </button>
      </div>
      {spec.filter === 'select' ? (
        <>
          <input
            className="filter-menu-input"
            aria-label={`Search ${spec.header} options`}
            placeholder="Find an option…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="filter-options">
            {options
              .filter((option) => option.toLowerCase().includes(search.toLowerCase()))
              .map((option) => (
                <label key={option}>
                  <input
                    type="checkbox"
                    checked={selected.includes(option)}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...selected, option]
                        : selected.filter((v) => v !== option)
                      column.setFilterValue(next.length ? next : undefined)
                    }}
                  />
                  <span>{option}</span>
                </label>
              ))}
            {!options.filter((option) => option.toLowerCase().includes(search.toLowerCase()))
              .length && <p>No matching options</p>}
          </div>
        </>
      ) : spec.filter === 'number' ? (
        <div className="number-filter">
          <label>
            Minimum
            <input
              type="number"
              aria-label={`Minimum ${spec.header}`}
              value={range.min || ''}
              onChange={(e) => {
                const next = { ...range, min: e.target.value }
                column.setFilterValue(next.min || next.max ? next : undefined)
              }}
            />
          </label>
          <label>
            Maximum
            <input
              type="number"
              aria-label={`Maximum ${spec.header}`}
              value={range.max || ''}
              onChange={(e) => {
                const next = { ...range, max: e.target.value }
                column.setFilterValue(next.min || next.max ? next : undefined)
              }}
            />
          </label>
        </div>
      ) : (
        <input
          className="filter-menu-input"
          aria-label={`Filter value for ${spec.header}`}
          placeholder="Contains…"
          value={String(filter ?? '')}
          onChange={(e) => column.setFilterValue(e.target.value || undefined)}
        />
      )}
      <div className="filter-menu-footer">
        <button
          onClick={() => {
            column.setFilterValue(undefined)
            setSearch('')
          }}
          disabled={!column.getIsFiltered()}
        >
          Clear filter
        </button>
        <button onClick={() => close(true)}>Done</button>
      </div>
    </div>,
    document.body,
  )
}
