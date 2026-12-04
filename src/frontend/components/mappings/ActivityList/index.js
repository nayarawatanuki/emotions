import { ActionButton } from '../../ActionButton';
import React from 'react';
import { DataRow } from '../../DataTable';
import { useHistory } from 'react-router-dom';

import { useActivityContext } from '../../../context/activityContext';

export const activityColumns = [
  { key: 'name', label: 'Atividade' },
  { key: 'status', label: 'Status' },
  { key: 'action', label: 'Ação' },
];

function ActivityList({ columns, activity, canReviewReward, loadingReward, onReviewReward }) {
  const { saveId } = useActivityContext();
  const history = useHistory();
  const completed = activity.status === 'realizada';

  function openActivity() {
    saveId(String(activity.id));
    history.push({ pathname: '/play-activity', search: String(activity.id) });
  }

  return <DataRow columns={columns} cells={{
    name: (<>
      <span className="legacy-cell-value">{activity.name}</span>
    </>),
    status: (<>
      {completed ? 'Realizada' : activity.status}
    </>),
    action: (<>
      {completed && canReviewReward && (
          <ActionButton appearance="custom" type="button" className="btn btn-sm btn-info d-inline-block mr-1"
            aria-label={`Ver recompensa: ${activity.name}`} aria-disabled={loadingReward}
            onClick={(event) => onReviewReward(activity, event.currentTarget)}>
            Ver recompensa
          </ActionButton>
        )}
        {!completed && (
          <ActionButton appearance="custom" type="button" className="btn btn-sm btn-info d-inline-block mr-1"
            aria-label={`Começar atividade: ${activity.name}`} onClick={openActivity}>
            Começar atividade
          </ActionButton>
        )}
    </>),
  }} />;
}

export default ActivityList;
