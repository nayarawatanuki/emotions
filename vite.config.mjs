import { defineConfig, loadEnv, transformWithOxc } from 'vite';

const frontendJs = /\/src\/(?:frontend\/.*|App|index)\.js$/;
const publicKeys = ['REACT_APP_DEMO_MODE', 'REACT_APP_SAME_ORIGIN', 'REACT_APP_LEGACY_API_URL'];

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), ['REACT_APP_', 'PUBLIC_URL']);
    return {
        base: env.PUBLIC_URL || '/',
        build: { outDir: 'build' },
        server: { host: 'localhost', port: 3001 },
        preview: { host: 'localhost' },
        plugins: [{
            name: 'legacy-frontend-jsx',
            enforce: 'pre',
            transform(code, id) {
                if (frontendJs.test(id)) {
                    return transformWithOxc(code, id, { lang: 'jsx', jsx: { runtime: 'automatic' } });
                }
            },
        }],
        optimizeDeps: {
            rolldownOptions: { moduleTypes: { '.js': 'jsx' } },
        },
        define: Object.fromEntries(publicKeys.map(key => [`process.env.${key}`, JSON.stringify(env[key] || '')])),
    };
});
