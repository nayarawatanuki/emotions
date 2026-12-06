import React, { useState } from "react";
import { useHistory } from 'react-router-dom';
import { useKidContext } from '../../context/kidContext';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';

import { Container, Content, EmotionPieces, AccessLink } from './styles';

const demoMode = process.env.REACT_APP_DEMO_MODE === 'true';

function Home() {
    const history = useHistory();
    const { saveId, saveName } = useKidContext();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');

    async function openDemo(role) {
        setError('');
        setPending(true);
        try {
            const { data } = await api.post('/api/demo/session', { role });
            if (role === 'child') {
                saveId(data.id);
                saveName(data.name);
            }
            history.push(role === 'child' ? '/kid-activities' : '/kids');
        } catch {
            setError('Não foi possível abrir a demonstração. Tente novamente.');
        } finally {
            setPending(false);
        }
    }

    return (
        <div>
            <PageHeader title="Acessos" titleAs="span" />
        
            <Container>
                <Content>
                    <EmotionPieces aria-hidden="true">
                        <span />
                        <span />
                        <span />
                    </EmotionPieces>
                    <h1>Bem-Vindo(a)!</h1>
                    {demoMode ? (
                        <>
                            <AccessLink as="button" type="button" disabled={pending} onClick={() => openDemo('child')}>
                                Acesso Criança
                            </AccessLink>
                            <AccessLink as="button" type="button" disabled={pending} onClick={() => openDemo('professional')}>
                                Acesso Psicólogo(a)
                            </AccessLink>
                        </>
                    ) : (
                        <>
                            <AccessLink to="/kid-login">Acesso Criança</AccessLink>
                            <AccessLink to="/professional-login">Acesso Psicólogo(a)</AccessLink>
                        </>
                    )}
                    {error && <p role="alert">{error}</p>}
                </Content>
            </Container>
        </div>
    )
}

export default Home;