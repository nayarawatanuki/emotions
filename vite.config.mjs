import { defineConfig, transformWithOxc } from 'vite';

const frontendJs = /\/src\/(?:frontend\/.*|App|index)\.js$/;

const mediaProxy = {
    '/kidPhoto': 'http://localhost:3000',
    '/taskImage': 'http://localhost:3000',
};

export default defineConfig({
    build: { outDir: 'build' },
    server: { host: 'localhost', port: 3001, proxy: mediaProxy },
    preview: { host: 'localhost', port: 3001, proxy: mediaProxy },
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
});
