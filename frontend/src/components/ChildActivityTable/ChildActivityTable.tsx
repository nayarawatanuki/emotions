import type { ReactNode } from 'react'
import type { DirectoryPaginationProps } from '../DirectoryPagination/DirectoryPagination'
import { DataTable } from '../DataTable/DataTable'

export function ChildActivityTable({ labelledBy, busy, rows, empty, pagination }: {
  labelledBy: string
  busy: boolean
  rows: { id: string; name: string; status: string; action: ReactNode }[]
  empty: string
  pagination: DirectoryPaginationProps
}) {
  return (
    <DataTable pagination={pagination} labelledBy={labelledBy} busy={busy} headers={['Atividade', 'Situação', 'Ação']}
      rows={rows.map(({ id, name, status, action }) => ({ id, cells: [name, status, action] }))}
      empty={<p>{empty}</p>} />
  )
}
