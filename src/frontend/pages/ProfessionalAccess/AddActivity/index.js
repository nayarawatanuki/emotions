import { readActivityFields } from '../../../../activity-fields.mjs';
import { ActionButton, FormActions } from '../../../components/ActionButton';
import FormField from '../../../components/FormField';
import React, { useRef, useState } from 'react';
import PageHeader from '../../../components/PageHeader';

import { App, Container, Content } from './styles.js';

import { useHistory, useLocation } from 'react-router-dom'

import api from '../../../services/api/index';
import Upload from '../../../components/Upload';
import FileList from '../../../components/mappings/FileList';
import { useKidContext } from "../../../context/kidContext";

function AddActivity() {
  const [activityImage, setActivityImage] = useState(null);
  const [rewardImage, setRewardImage] = useState(null);
  const [status, setStatus] = useState('');

  const { kid_id: selectedChild } = useKidContext();
  const { search } = useLocation();
  const childId = /^\?\d+$/.test(search) ? search.slice(1) : selectedChild;
  const history = useHistory();
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);

  async function sendActivity(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (saving.current || !childId) return;

    const data = new FormData(form);
    const { error, fields } = readActivityFields(Object.fromEntries(data));
    if (error || !activityImage || !rewardImage) {
      setStatus(error || 'Escolha a imagem da atividade e a imagem da recompensa.');
      return;
    }

    Object.entries(fields).forEach(([key, value]) => data.set(key, value));
    data.set('image', activityImage);
    data.set('photo', rewardImage);

    saving.current = true;
    setBusy(true);
    setStatus('');
    try {
      await api.post(`/api/kids/${childId}/activities`, data);
      history.push('/kids');
    } catch (error) {
      setStatus(error.response?.data?.error || 'Não foi possível salvar a atividade.');
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

    return (
      <App>
        <PageHeader title="Adicionar atividade" backTo="/kids" />
        <Container>
          <Content>
            <form className="legacy-form" onSubmit={sendActivity}>
              <p>Todos os campos são obrigatórios.</p>
              <FormField label="Nome">
                  <input type="text" id="name" name="name" className="form-control" required placeholder="Nome da Atividade" maxLength={255} />
              </FormField>
              <FormField label="Emoção (resposta correta)">
                  <input type="text" id="emotion" name="emotion" className="form-control" required placeholder="Qual será a emoção trabalhada?" maxLength={255} />
              </FormField>
              <div className="form-group" >
                <label htmlFor="image">Escolha a imagem</label>
                <Upload id="image" label="Escolher imagem da atividade" onUpload={([file]) => setActivityImage(file)} />
                
                {activityImage && <FileList file={activityImage} onDelete={() => setActivityImage(null)} />}
              </div>

              <FormField label="Descrição da imagem"
                help="Descreva os sinais visíveis, como a expressão ou a postura. Evite dizer o nome da emoção.">
                <textarea id="image-description" name="image_description" className="form-control" required maxLength={255} />
              </FormField>

              <p style={{fontWeight: 'bold'}}>Entre as alternativas abaixo, insira UMA correta:</p>
              
              <FormField label="Alternativa 1">
                  <input type="text" id="response1" name="response1" className="form-control" required placeholder="Emoção Alternativa 1" maxLength={255} />
              </FormField>

              <FormField label="Alternativa 2">
                  <input type="text" id="response2" name="response2" className="form-control" required placeholder="Emoção Alternativa 2" maxLength={255} />
              </FormField>

              <FormField label="Alternativa 3">
                  <input type="text" id="response3" name="response3" className="form-control" required placeholder="Emoção Alternativa 3" maxLength={255} />
              </FormField>

              <div className="form-group" >
                <label htmlFor="photo">Escolha a imagem da mensagem de resposta certa</label>
                <Upload id="photo" label="Escolher imagem da recompensa" onUpload={([file]) => setRewardImage(file)} />
                
                {rewardImage && <FileList file={rewardImage} onDelete={() => setRewardImage(null)} />}
              </div>

              <FormField label="Mensagem de resposta certa">
                  <input type="text" id="message" name="message" className="form-control" required maxLength={255}/>
              </FormField>

              {!childId && <p role="alert">Selecione uma criança antes de cadastrar a atividade.</p>}
              {status && <p role="alert">{status}</p>}
              <FormActions>
                <ActionButton to="/kids" variant="danger">Cancelar</ActionButton>

                <ActionButton type="submit" variant="success" disabled={busy || !childId}>Criar atividade</ActionButton>
              </FormActions>
            </form>
          </Content>
        </Container>
      </App>
    )
  }


export default AddActivity;
