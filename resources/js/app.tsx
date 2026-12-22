import '../css/app.css';
import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react';

const pages = import.meta.glob<ResolvedComponent>('./pages/**/*.tsx');

// The Inertia plugin also builds this file for the server (bootstrap/ssr).
createInertiaApp({
    resolve: (name) => {
        const page = pages[`./pages/${name}.tsx`];

        if (!page) {
            throw new Error(`Unknown page: ${name}`);
        }

        return page();
    },
    progress: { color: 'var(--brand)' },
});
