import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    optimizeDeps: { entries: ['index.html'] },
    server: {
        fs: {
            deny: [
                '.env',
                '.env.*',
                '*.{crt,pem,key,p12,pfx,cer,der}',
                '.npmrc',
                '.yarnrc.yml',
                '**/.git/**',
                '**/docs/**',
                '**/legacy/**',
            ],
        },
        watch: { ignored: ['**/docs/**', '**/legacy/**'] },
    },
});
