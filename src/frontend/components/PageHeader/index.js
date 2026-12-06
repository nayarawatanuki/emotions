import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

import ribbon from './spectrum-ribbon.png';

const Header = styled.header`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem clamp(0.75rem, 4vw, 2rem);
  background: #f8f9fa;
`;

const Ribbon = styled.img`
  display: block;
  width: clamp(2rem, 6vw, 2.5rem);
  height: auto;
  transform: rotate(-18deg);
`;

const HeaderContent = styled.div`
  &.navbar {
    min-width: 0;
    padding: 0;
  }
`;

const HeaderTitle = styled.h1`
  max-inline-size: 100%;
  margin: 0;
  font-size: clamp(1.25rem, 4vw, 1.75rem);
  font-weight: 500;
  line-height: 1.25;
  overflow-wrap: anywhere;

  &:is(a) {
    display: inline-flex;
    align-items: center;
    min-block-size: 44px;
    color: inherit;
  }

  @media (width < 480px) {
    text-align: center;
  }
`;

function PageHeader({ children, title, titleAs = 'h1', titleTo, titleRef, backTo }) {
  return (
    <Header>
      <Ribbon src={ribbon} alt="" />
      <HeaderContent className="navbar navbar-light">
        {backTo && <Link className="button button-info" to={backTo}>Voltar</Link>}
        {title && (
          <HeaderTitle as={titleTo ? Link : titleAs} to={titleTo} ref={titleRef} tabIndex={titleRef ? -1 : undefined}>
            {title}
          </HeaderTitle>
        )}
        {children}
      </HeaderContent>
    </Header>
  );
}

export default PageHeader;
