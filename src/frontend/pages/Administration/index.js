import { ActionButton } from '../../components/ActionButton';
import React from "react";
import PageHeader from '../../components/PageHeader';

import { App, Container, Content } from './styles';

function Administration() {
    return (
        <App>
            <PageHeader title="Início" titleTo="/" />

            <Container>
                <Content>
                    <h1>Administração</h1>
                    <ActionButton to="/add-administrator" className="btn-lg btn-block float-center">
                        Adicionar administrador
                    </ActionButton>
                </Content>
            </Container>
        </App>
    )
}

export default Administration;