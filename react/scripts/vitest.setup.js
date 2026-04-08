import React from 'react';

// React is a global in the Sprockets pipeline. Mirror that here for tests.
globalThis.React = React;

// Suppress console.warn output in tests. Individual tests can still spy on
// console.warn to assert warnings are emitted.
vi.spyOn(console, 'warn').mockImplementation(() => {});
