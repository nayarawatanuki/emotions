import React, { useEffect, useId, useRef, useState } from 'react';
import styled from 'styled-components';

import { ActionButton } from './frontend/components/ActionButton';

const Fields = styled.form`
    display: grid;
    gap: 0.75rem;
    inline-size: min(100%, 24rem);
    margin-inline: auto;
    margin-block: 1rem;
    text-align: start;

    select {
        min-block-size: 2.75rem;
        inline-size: 100%;
        padding-inline: 0.5rem;
        font: inherit;
    }
`;

export default function DemoProfilePicker({ profiles, pending, onChoose }) {
    const id = useId();
    const field = useRef(null);
    const [profile, setProfile] = useState('');

    useEffect(() => field.current?.focus(), []);

    return (
        <Fields onSubmit={(event) => {
            event.preventDefault();
            onChoose(Number(profile));
        }}>
            <label htmlFor={id}>Perfil de demonstração</label>
            <select id={id} ref={field} value={profile} required disabled={pending}
                onChange={(event) => setProfile(event.target.value)}>
                <option value="">Escolher perfil</option>
                {profiles.map(({ id, name, original }) => (
                    <option key={id} value={id}>{original ? 'Criança (atividade do Hulk)' : name}</option>
                ))}
            </select>
            <ActionButton type="submit" disabled={pending || !profile}>Ver atividades</ActionButton>
        </Fields>
    );
}
