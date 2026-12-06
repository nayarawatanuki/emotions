import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Switch, Route, useLocation } from 'react-router-dom';
import App from './App';
import useArrowNavigation from './frontend/global/useArrowNavigation';
import GlobalStyle from './frontend/global/styles';
import PageHeader from './frontend/components/PageHeader';
import { Card, Container } from './frontend/global/styles/card';

import Home from './frontend/pages/Home/index';

import Administration from './frontend/pages/Administration/index';
import AddAdministrator from './frontend/pages/Administration/AddAdministrator';

import KidAccess from './frontend/pages/KidAccess/Login/index';
import KidActivities from './frontend/pages/KidAccess/Activities/index';
import PlayActivity from './frontend/pages/KidAccess/PlayActivity/index';

import ProfessionalAccess from './frontend/pages/ProfessionalAccess/Login/index';
import Kids from './frontend/pages/ProfessionalAccess/Kids/index';
import Activities from './frontend/pages/ProfessionalAccess/Activities/index';
import AddKid  from './frontend/pages/ProfessionalAccess/AddKid/index';
import AddActivity  from './frontend/pages/ProfessionalAccess/AddActivity/index';

import KidProvider  from './frontend/context/kidContext';
import ActivityProvider  from './frontend/context/activityContext';

const pageTitles = {
  '/': 'Início',
  '/home': 'Início',
  '/administration': 'Administração',
  '/add-administrator': 'Adicionar administrador',
  '/kid-login': 'Acesso da criança',
  '/professional-login': 'Acesso profissional',
  '/kids': 'Crianças',
  '/add-kid': 'Adicionar criança',
  '/activities': 'Atividades',
  '/add-activity': 'Adicionar atividade',
  '/kid-activities': 'Minhas atividades',
  '/play-activity': 'Responder atividade',
};

function PageTitle() {
  useArrowNavigation('legacy-content');
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    const route = pathname.replace(/\/$/, '').toLowerCase() || '/';
    document.title = `${pageTitles[route] || 'Página não encontrada'} — Emotions`;
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      document.getElementById('legacy-content')?.focus();
    }
  }, [pathname]);

  return null;
}

const root = createRoot(document.getElementById('root'));

root.render(
  <KidProvider>
    <ActivityProvider>
      <BrowserRouter>
        <PageTitle />
        <GlobalStyle />
        <a className="legacy-skip-link" href="#legacy-content" onClick={(event) => {
          event.preventDefault();
          const content = document.getElementById('legacy-content');
          content.focus();
          content.scrollIntoView();
        }}>Ir para o conteúdo</a>
        <div id="legacy-content" tabIndex={-1}>
          <Switch>
            <Route path="/" exact={true} component={App} />
            <Route path="/home" exact={true} component={Home} />

            <Route path="/administration" exact={true} component={Administration} />
            <Route path="/add-administrator" exact={true} component={AddAdministrator} />

            <Route path="/kid-login" exact={true} component={KidAccess} />
            <Route path="/kid-activities" exact={true} component={KidActivities} />
            <Route path="/play-activity" exact={true} component={PlayActivity} />

            <Route path="/professional-login" exact={true} component={ProfessionalAccess} />
            <Route path="/kids" exact={true} component={Kids} />
            <Route path="/activities" exact={true} component={Activities} />
            <Route path="/add-kid" exact={true} component={AddKid} />

            <Route path="/add-activity" exact={true} component={AddActivity} />
            <Route>
              <PageHeader title="Página não encontrada" />
              <Container><Card><a className="btn" href="/">Voltar para o início</a></Card></Container>
            </Route>
          </Switch>
        </div>
      </BrowserRouter>
    </ActivityProvider>
  </KidProvider>
);
