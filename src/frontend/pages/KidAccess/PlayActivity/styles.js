import styled from 'styled-components';

export const ActivityScreen = styled.div`
    display: flex;
    flex-direction: column;
    block-size: 100dvh;

    > header {
        flex-shrink: 0;
    }
`;

export const Container = styled.main`
    display: flex;
    flex: 1;
    justify-content: center;
    min-block-size: 0;
    padding: clamp(0.5rem, 2dvh, 1.5rem) clamp(0.75rem, 4vw, 2rem);
`;

export const Content = styled.div`
    display: flex;
    flex-direction: column;
    inline-size: min(100%, 48rem);
    min-inline-size: 0;
    padding: clamp(0.75rem, 2dvh, 1.5rem) clamp(0.75rem, 3vw, 1.5rem);

    > :not(img) {
        flex-shrink: 0;
    }

    > img {
        flex: 1 1 0;
        inline-size: 100%;
        min-block-size: 4rem;
        max-block-size: 32rem;
        margin: 0;
        object-fit: contain;
    }
    background: #fff;
    color: #203237;
    border-radius: 1rem;
    overflow-wrap: break-word;

    h2 {
        font-size: clamp(1.25rem, 5vw, 2rem);
        margin-block: 0 0.375rem;
    }

    p {
        margin-block: 0 0.375rem;
    }

    [role='status']:empty {
        margin: 0;
    }

    fieldset {
        gap: 0.5rem;
        margin-block: 0.5rem 0;
    }
`;
