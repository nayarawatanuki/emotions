import styled, { css } from 'styled-components';

export const App = styled.div`
    height: auto 100%;
    margin-top: 0px;
    display: auto;
    justify-content: center;
    align-items: center;
`;

export const Container = styled.div`
    height: auto 100%;
    margin: 5%;
    display: flex;
    justify-content: center;
    align-items: center;
`;

export const Content = styled.div`
    min-width: 0;
    width: 70%;
    height: auto 100%;
    margin: auto;
    display: center;
    float: center;
    background: #FFF;
    border-radius: 10px;
    box-shadow: 20px 20px 0px rgba(0, 0, 0, 0.1);
    padding: 30px;

    @media (max-width: 48rem) {
        width: 100%;
        padding: clamp(1rem, 4vw, 1.875rem);
    }
    resize: auto;
`;
