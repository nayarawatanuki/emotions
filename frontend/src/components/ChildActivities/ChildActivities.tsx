import { WorkspacePanel } from '../WorkspacePanel/WorkspacePanel'
import { useId, useState } from 'react'
import type { OpenActivity } from '../../features/activities/activities-api'
import { AvailableActivities } from '../AvailableActivities/AvailableActivities'
import { ChildActivityHistory } from '../ChildActivityHistory/ChildActivityHistory'
import { TabGroup } from '../TabGroup/TabGroup'
import './ChildActivities.css'

const tabs = ['Disponíveis', 'Concluídas'] as const

export function ChildActivities({ csrfToken, disabled, visible, onUnauthorized, onOpen, returnCount }: {
  csrfToken: string
  disabled: boolean
  visible: boolean
  onUnauthorized: () => void
  onOpen: (activity: OpenActivity) => void
  returnCount: number
}) {
  const id = useId()
  const [selected, setSelected] = useState(0)

  return (
    <WorkspacePanel labelledBy={id}>
      <h2 id={id}>Minhas atividades</h2>
      <TabGroup labelledBy={id} labels={tabs} selected={selected} onSelect={setSelected}
        disabled={disabled || !visible} focusRequest={returnCount}
        renderPanel={(tabId, focusTab) => selected === 0 ? (
          <AvailableActivities csrfToken={csrfToken} disabled={disabled} visible={visible}
            onUnauthorized={onUnauthorized} onOpen={onOpen} labelledBy={tabId} refreshKey={returnCount}
            focusTab={focusTab} />
        ) : (
          <ChildActivityHistory visible={visible} disabled={disabled}
            onUnauthorized={onUnauthorized} labelledBy={tabId} focusTab={focusTab} />
        )} />
    </WorkspacePanel>
  )
}
