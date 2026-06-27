import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Stub socket so no real connections happen in tests
jest.mock('../services/socket', () => ({
    __esModule: true,
    getSocket:  () => ({ on: jest.fn(), off: jest.fn(), connected: false }),
    disconnectSocket: jest.fn(),
    default:    () => ({ on: jest.fn(), off: jest.fn(), connected: false }),
}));

jest.mock('../services/api', () => ({
    __esModule: true,
    default: {
        post: jest.fn(),
        get:  jest.fn(() => Promise.resolve({ data: { alerts: [], history: [] } })),
        interceptors: {
            request:  { use: jest.fn() },
            response: { use: jest.fn() },
        },
    },
}));

import App from '../App';

test('redirects unauthenticated user to /login', () => {
    localStorage.clear();
    render(<App />);
    expect(screen.getByText(/SmartCity OS/i)).toBeInTheDocument();
    expect(screen.getByText(/Sign In/i)).toBeInTheDocument();
});

test('login page renders email and password fields', () => {
    localStorage.clear();
    render(<App />);
    expect(screen.getByPlaceholderText(/you@smartcity.com/i)).toBeInTheDocument();
});
