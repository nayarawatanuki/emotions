import { DataCell } from '../../DataTable';
import { legacyMediaUrl } from '../../../services/api';
import { ActionButton } from '../../ActionButton';
import React, { useId, useState } from "react";

import './style.css';
import { Preview } from './styles';

function ActivityList({ activity, result, deleteActivity }){

  const detailsId = useId();
  const [openDetails, setOpenDetails] = useState(null);

  function toggleDetails(section) {
    setOpenDetails((open) => open === section ? null : section);
  }

  
  const { name, emotion, response1, response2, response3, image, status } = activity;

  return(
    <tr role="row" className="tr">
      <DataCell label="Imagem">
        <Preview
          src={legacyMediaUrl(image)}
          role={activity.image_description ? 'img' : undefined}
          aria-label={activity.image_description || undefined}
          aria-hidden={!activity.image_description}
        />  
      </DataCell>
      
      <DataCell label="Nome">
        {name}
      </DataCell>

      <DataCell label="Emoção">
        {emotion}
      </DataCell>

      <DataCell label="Situação">
        {status === 'realizada' ? 'Realizada' : status}
      </DataCell>

      <DataCell label="Alternativas de resposta">
        <div className="result" fit-content='true'>
            <ActionButton size="compact"
                type="button"
                aria-label="Ver alternativas"
                aria-expanded={openDetails === 'alternatives'}
                aria-controls={detailsId + '-alternatives'}
                onClick={() => toggleDetails('alternatives')} icon="alternatives" />
            <div id={detailsId + '-alternatives'} className="resultInfo" hidden={openDetails !== 'alternatives'}>
              resposta1: {response1} <br/>
              resposta2: {response2} <br/>
              resposta3: {response3}
            </div>
        </div>
      </DataCell>
      
      <DataCell label="Resultado">
        {result && (
          <div className="result" fit-content='true'>
              <ActionButton size="compact"
                  type="button"
                  aria-label="Ver resultado"
                  aria-expanded={openDetails === 'result'}
                  aria-controls={detailsId + '-result'}
                  onClick={() => toggleDetails('result')} icon="list" variant="warning" />
              <div id={detailsId + '-result'} className="resultInfo" hidden={openDetails !== 'result'}>
                tentativas: {result.tries} <br/>
                resposta: {result.response} <br/>
                tempo: {result.time}
              </div>
          </div>
        )}
      </DataCell>

      <DataCell label="Ações">
        <ActionButton size="compact"
          type="button"
          aria-label={`Excluir atividade ${name}`}
          onClick={(e) => {
            e.preventDefault();
            deleteActivity(activity.id);
          }} icon="delete" variant="danger" />
      </DataCell>
    </tr>
  )
}

export default ActivityList;