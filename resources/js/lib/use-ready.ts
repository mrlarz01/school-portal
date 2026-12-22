import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * False in HTML made on the server, true once the page can react. A form sent
 * before that would put its answers in the address bar.
 */
export const useReady = () =>
    useSyncExternalStore(
        never,
        () => true,
        () => false,
    );
