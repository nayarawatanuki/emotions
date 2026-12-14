import styled from 'styled-components';
import { ActionButton } from '../../../components/ActionButton';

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
    border-radius: 10px;
    background: #fff;
    box-shadow: clamp(0.25rem, 2vw, 1.25rem) clamp(0.25rem, 2dvh, 1.25rem) 0 rgb(0 0 0 / 10%);

    .tcc-activity-feedback {
        margin: 0;
    }

    .tcc-activity-feedback:not(:empty) {
        margin-top: 0.5rem;
    }
`;

export const ActivityImage = styled.img`
    display: block;
    max-width: 100%;
    height: auto;
    margin: 0 auto;
`;

export const Answers = styled.fieldset`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 5rem));
    justify-content: center;
    gap: 0.5rem;
    min-width: 0;
    margin-block-start: 0.5rem;
`;

export const Answer = styled(ActionButton).attrs({ appearance: 'custom' })`
    --focus-accent: var(--theme-wallpaper);
    min-height: 44px;
    min-width: 0;
    overflow-wrap: anywhere;
    border: 5px double #ae8625;
    border-radius: 17%;
    background: linear-gradient(to right in srgb, #503809, #6f5518);
    color: #fff;
    cursor: pointer;

    &:hover:not([aria-disabled='true']) {
        background: linear-gradient(to right in srgb, #59410e, #6f5518);
        box-shadow: 0 0 0.5rem #ae8625;
    }

    &:active:not([aria-disabled='true']) {
        background: linear-gradient(to right in srgb, #493107, #59410e);
        box-shadow: none;
    }

    &[aria-disabled='true'] {
        cursor: wait;
    }
`;

export const FinishActions = styled.div`
    display: flex;
    justify-content: flex-end;
    margin-block-start: 0.5rem;

    > .action-outline {
        margin: 0;
    }

    @media (width < 480px) {
        justify-content: center;
    }
`;
