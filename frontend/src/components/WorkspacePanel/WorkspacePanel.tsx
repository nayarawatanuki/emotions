import type { ReactNode } from 'react'
import './WorkspacePanel.css'

export function WorkspacePanel({ labelledBy, className, children }: {
  labelledBy: string
  className?: string
  children: ReactNode
}) {
  return (
    <section className={className ? `workspace-panel ${className}` : 'workspace-panel'} aria-labelledby={labelledBy}>
      {children}
    </section>
  )
}
