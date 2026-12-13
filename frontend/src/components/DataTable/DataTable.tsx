import type { ReactNode } from 'react'
import { DirectoryPagination, type DirectoryPaginationProps } from '../DirectoryPagination/DirectoryPagination'
import './DataTable.css'

export function DataTable({ labelledBy, caption, busy, headers, rows, empty, pagination }: {
  labelledBy?: string
  caption?: ReactNode
  busy?: boolean
  headers: readonly string[]
  rows: { id: string; cells: ReactNode[] }[]
  empty: ReactNode
  pagination?: DirectoryPaginationProps
}) {
  const content = rows.length ? (
    <table className="data-table" aria-labelledby={labelledBy} aria-busy={busy}>
      {caption && <caption>{caption}</caption>}
      <thead>
        <tr>
          {headers.map((header) => <th key={header} scope="col">{header}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ id, cells }) => (
          <tr key={id}>
            {headers.map((header, index) => index === 0
              ? <th key={header} scope="row">{cells[index]}</th>
              : <td key={header}>{cells[index]}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  ) : empty

  if (!pagination) return content

  return (
    <div className="data-table-container">
      {content}
      <DirectoryPagination {...pagination} />
    </div>
  )
}
