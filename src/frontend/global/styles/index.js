import { createGlobalStyle } from 'styled-components';

import 'react-circular-progressbar/dist/styles.css';

export default createGlobalStyle`
    .form-check > label[for] {
        display: inline-flex;
        align-items: center;
        min-block-size: 44px;
    }

    :root {
        --theme-accent: #105c66;
        --theme-wallpaper: #057b89;
    }

    * {
        margin: 0;
        padding: 0;
        outline: 0;
        box-sizing: border-box;
    }

    body :is(a, button, input, select, textarea, [tabindex]):focus-visible {
        outline: 3px solid var(--focus-accent, var(--theme-accent));
        outline-offset: 3px;
        scroll-margin-block: 1rem;
    }

    @media (forced-colors: active) {
        body :is(a, button, input, select, textarea, [tabindex]):focus-visible {
            outline-color: Highlight;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .swal-overlay,
        .swal-modal,
        .swal-icon,
        .swal-icon::before,
        .swal-icon::after,
        .swal-icon * {
            animation: none;
            transition: none;
        }
    }

    #tcc-content:focus {
        outline: none;
    }

    .tcc-skip-link {
        position: fixed;
        z-index: 1000;
        inset-block-start: 1rem;
        inset-inline-start: 1rem;
        transform: translateY(calc(-100% - 2rem));
        padding: 0.5rem 0.75rem;
        background: #fff;
        color: var(--theme-accent);
    }

    .tcc-skip-link:focus {
        transform: none;
    }

    .tcc-skip-link:focus-visible {
        box-shadow: 0 0 0 6px #fff;
    }

    .form-control {
        min-block-size: 44px;
        border-color: #647d83;
    }

    .form-control:focus {
        border-color: var(--theme-accent);
    }

    .form-control::placeholder {
        color: #535a60;
        opacity: 1;
    }

    .swal-modal:not(.tcc-reward-modal) .swal-button--confirm {
        background: #11626d;
        color: #fff;
    }

    .swal-modal:not(.tcc-reward-modal) .swal-button--confirm:hover,
    .swal-modal:not(.tcc-reward-modal) .swal-button--confirm:active {
        background: #105b65;
    }

    .swal-modal .swal-button--cancel {
        color: #404040;
    }

    .swal-modal .swal-text {
        color: #595959;
    }

    header {
        width: auto;
        margin: 0;
        padding: 0;
        outline: 0;
        box-sizing: border-box;
    }

    body {
        font-family: Arial, Helvetica, sans-serif;
        background: var(--theme-wallpaper);
        text-rendering: optimizeLegibility;
        -webkit-font-smoothing: antialiased;
    }

    html, header, body, #root {
        height: auto 100%
    }
`;