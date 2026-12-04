import { ActionButton } from '../../ActionButton';
import React, { useState } from 'react';

import { legacyMediaUrl } from '../../../services/api';
import { DataRow } from '../../DataTable';
import { Preview, Input } from './styles';

const fields = [
  { name: 'treatment', label: 'Tratamento' },
  { name: 'user', label: 'Usuário', freeText: true },
  { name: 'code', label: 'Novo código', inputMode: 'numeric', type: 'password' },
  { name: 'name', label: 'Nome' },
  { name: 'rate', label: 'Grau' },
  { name: 'birth', label: 'Nascimento' },
  { name: 'parent', label: 'Responsável' },
  { name: 'note', label: 'Observações', freeText: true },
];

export const kidColumns = [
  { key: 'photo', label: 'Foto' },
  ...fields.map(({ name, label }) => ({ key: name, label, className: `legacy-${name}-cell` })),
  { key: 'activities', label: 'Atividades' },
  { key: 'actions', label: 'Ações' },
];

function KidList({ columns, kid, updateKid, deleteKid }) {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  function edit() {
    setDraft(Object.fromEntries(fields.map(({ name }) => [name, name === 'code' ? '' : kid[name] ?? ''])));
  }

  async function save() {
    if (saving || !draft) return;
    setSaving(true);
    try {
      const { code, ...details } = draft;
      if (await updateKid(kid.id, { ...details, ...(code ? { code } : {}) })) setDraft(null);
    } finally {
      setSaving(false);
    }
  }

  const fieldCells = Object.fromEntries(fields.map(({ name, label, inputMode, type = 'text', freeText }) => [
    name,
    draft ? (
      <Input aria-label={label} name={name} type={type} inputMode={inputMode}
        value={draft[name]} disabled={saving}
        onChange={(event) => {
          const { value } = event.target;
          setDraft((previous) => ({ ...previous, [name]: value }));
        }} />
    ) : (
      <span className={freeText ? 'legacy-cell-value legacy-cell-value--free-text' : 'legacy-cell-value'}>
        {name === 'code' ? '—' : kid[name] || '—'}
      </span>
    ),
  ]));

  return <DataRow columns={columns} cells={{
    photo: kid.photo && <Preview src={legacyMediaUrl(kid.photo)} alt="" />,
    ...fieldCells,
    activities: (
      <>
        <ActionButton size="compact" icon="add" to={{ pathname: '/add-activity', search: String(kid.id) }}
          aria-label={`Adicionar atividade para ${kid.name}`} />
        <ActionButton size="compact" icon="list" to={{ pathname: '/activities', search: String(kid.id) }}
          aria-label={`Ver atividades de ${kid.name}`} />
      </>
    ),
    actions: (
      <>
        <ActionButton size="compact" variant="info" icon="edit" disabled={Boolean(draft)}
          aria-label={`Editar cadastro de ${kid.name}`} onClick={edit} />
        <ActionButton size="compact" variant="success" icon="save" disabled={!draft || saving}
          aria-label={`Salvar cadastro de ${kid.name}`} onClick={save} />
        <ActionButton size="compact" variant="danger" icon="delete"
          aria-label={`Excluir cadastro de ${kid.name}`} onClick={() => deleteKid(kid.id)} />
      </>
    ),
  }} />;
}

export default KidList;
