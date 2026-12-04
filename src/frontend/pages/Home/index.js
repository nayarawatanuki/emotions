import React from "react";
import PageHeader from '../../components/PageHeader';

import { Container, Content, EmotionPieces, AccessLink } from './styles';

function Home() {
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
                    <AccessLink to="/kid-login">Acesso Criança</AccessLink>
                    <AccessLink to="/professional-login">Acesso Psicólogo(a)</AccessLink>
                </Content>
            </Container>
        </div>
    )
}

export default Home;