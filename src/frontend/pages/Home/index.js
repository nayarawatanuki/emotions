import { pageRoutes } from '../../../routes.mjs';
import PageHeader from '../../components/PageHeader';
import { ActionButton } from '../../components/ActionButton';
import React, { useState } from "react";
import { useHistory } from 'react-router-dom';
import { useKidContext } from '../../context/kidContext';
import api from '../../services/api';

import '../../global/styles/buttons/style.css';
import GlobalStyle from '../../global/styles';
import { App, Container, Content } from './styles';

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
            history.push(role === 'child' ? pageRoutes.kidActivities : pageRoutes.kids);
        } catch {
            setError('Não foi possível abrir a demonstração. Tente novamente.');
        } finally {
            setPending(false);
        }
    }

    return (
        <App>
            <PageHeader title="Acessos" />
            <Container>
                <Content>
                    <main>
                        <h1>Bem-Vindo(a)!</h1>
                    
                        {demoMode ? (
                            <>
                                <ActionButton className="btn-lg btn-block float-center" disabled={pending} onClick={() => openDemo('child')}>
                                    Acesso da criança
                                </ActionButton>
                                <ActionButton className="btn-lg btn-block float-center" disabled={pending} onClick={() => openDemo('professional')}>
                                    Acesso profissional
                                </ActionButton>
                            </>
                        ) : (
                            <>
                                <ActionButton to={pageRoutes.kidLogin} className="btn-lg btn-block float-center">
                                    Acesso da criança
                                </ActionButton>
                                <ActionButton to={pageRoutes.professionalLogin} className="btn-lg btn-block float-center">
                                    Acesso profissional
                                </ActionButton>
                            </>
                        )}
                        {error && <p role="alert">{error}</p>}
                    </main>
                </Content>
                <GlobalStyle />
            </Container>
        </App>                
    )
}

export default Home;