import { DataCell } from '../../DataTable';
import { pageRoutes } from '../../../../routes.mjs';
import { legacyMediaUrl } from '../../../services/api';
import { ActionButton } from '../../ActionButton';
import React, { useEffect, useRef, useState } from "react";

import { Preview, Input } from './styles';

import { useKidContext } from "../../../context/kidContext";

function KidList({ kid, updateKid, deleteKid }){ 

    const {saveId, saveName, savePhoto} = useKidContext();
    const photo = kid.photo;
    const [careActive, setCareActive] = useState(kid.treatment);
    const [user, setUser] = useState(kid.user);
    const [code, setCode] = useState('');
    const [name, setName] = useState(kid.name);
    const [grade, setGrade] = useState(kid.rate);
    const [birth, setBirth] = useState(kid.birth);
    const [parent, setParent] = useState(kid.parent);
    const [note, setNote] = useState(kid.note);
    
    const [isEditing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const editButton = useRef(null);
    const firstField = useRef(null);
    const wasEditing = useRef(false);

    useEffect(() => {
      if (isEditing) firstField.current?.focus();
      else if (wasEditing.current) editButton.current?.focus();
      wasEditing.current = isEditing;
    }, [isEditing]);
    
    return(
      <tr role="row" className='tr'>
        <DataCell label="Foto">
          <Preview
            src={legacyMediaUrl(photo)}
            aria-hidden="true"
          />  
        </DataCell>
        <DataCell label="Acompanhamento">
          {isEditing ? (
            <Input
              ref={firstField}
              aria-label="Acompanhamento"
              className="input"
              type="text"
              value={careActive}
              onChange={(e) => setCareActive(e.target.value)}
            />
          ) : careActive}
        </DataCell>
        <DataCell label="Usuário">
          {isEditing ? (
            <Input
              aria-label="Usuário"
              className="input"
              type="text"
              value={user}
              onChange={(e) => setUser(e.target.value)}
            />
          ) : user}
        </DataCell>
        <DataCell label="Código">
          {isEditing ? (
            <Input
              aria-label="Novo código de acesso"
              className="input"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          ) : "—"}
        </DataCell>
        <DataCell label="Nome">
          {isEditing ? (
            <Input
              aria-label="Nome"
              className="input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          ) : name}
        </DataCell>
        <DataCell label="Grau">
          {isEditing ? (
            <Input
              aria-label="Grau"
              className="input"
              type="text"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
            />
          ) : grade}
        </DataCell>
        <DataCell label="Nascimento">
          {isEditing ? (
            <Input
              aria-label="Nascimento"
              className="input"
              type="text"
              value={birth}
              onChange={(e) => setBirth(e.target.value)}
            />
          ) : birth}
        </DataCell>
        <DataCell label="Responsável">
          {isEditing ? (
            <Input
              aria-label="Responsável"
              className="input"
              type="text"
              value={parent}
              onChange={(e) => setParent(e.target.value)}
            />
          ) : parent}
        </DataCell>
        <DataCell label="Observações">
          {isEditing ? (
            <Input
              aria-label="Observações"
              className="input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          ) : note}
        </DataCell>
        <DataCell label="Atividades">
          <ActionButton size="compact" to={{ pathname: pageRoutes.addActivity, search: String(kid.id) }}
            aria-label={`Adicionar atividade para ${kid.name}`}
            onClick={() => saveId(kid.id)} icon="add" />
          <ActionButton size="compact" to={{ pathname: pageRoutes.activities, search: String(kid.id) }}
            aria-label={`Ver atividades de ${kid.name}`}
            onClick={() => {
              saveId(String(kid.id));
              saveName(kid.name);
              savePhoto(kid.photo);
            }} icon="list" />
        </DataCell>
        <DataCell label="Ações">
          <ActionButton size="compact"
            type="button"
            aria-label={`Editar cadastro de ${kid.name}`}
            disabled={isEditing}
            onClick={(e) => {
              e.preventDefault(); 
              editButton.current = e.currentTarget;
              setEditing(true);
            }} icon="edit" />
          <ActionButton size="compact"
            type="button"
            aria-label={`Salvar cadastro de ${kid.name}`}
            disabled={!isEditing || saving}
            onClick={async (e) => {
              e.preventDefault();
              if (saving) return;
              setSaving(true);
              const saved = await updateKid({
                id: kid.id,
                treatment: careActive,
                name,
                user,
                ...(code ? { code } : {}),
                rate: grade,
                birth,
                parent,
                note
              });
              setSaving(false);
              if (saved) {
                setCode('');
                setEditing(false);
              }
              else firstField.current?.focus();
            }} icon="save" variant="success" />
          <ActionButton size="compact"
            type="button"
            aria-label={`Excluir cadastro de ${kid.name}`}
            onClick={(e) => {
              e.preventDefault();
              deleteKid(kid.id);
            }} icon="delete" variant="danger" />
        </DataCell>
      </tr>
    )
}

export default KidList;