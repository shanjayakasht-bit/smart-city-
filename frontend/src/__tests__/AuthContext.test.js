import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';

// Mock the api module so tests don't make real HTTP calls
jest.mock('../services/api', () => ({
    __esModule: true,
    default: {
        post: jest.fn(),
        interceptors: {
            request:  { use: jest.fn() },
            response: { use: jest.fn() },
        },
    },
}));

import api from '../services/api';

const TestConsumer = () => {
    const { user, isAuth, login, logout, error, loading } = useAuth();
    return (
        <div>
            <span data-testid="is-auth">{String(isAuth)}</span>
            <span data-testid="username">{user?.username || ''}</span>
            <span data-testid="error">{error || ''}</span>
            <span data-testid="loading">{String(loading)}</span>
            <button onClick={() => login('test@test.com', 'Password@1')}>Login</button>
            <button onClick={logout}>Logout</button>
        </div>
    );
};

const renderWithAuth = () =>
    render(<AuthProvider><TestConsumer /></AuthProvider>);

beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
});

test('renders unauthenticated state by default', () => {
    renderWithAuth();
    expect(screen.getByTestId('is-auth').textContent).toBe('false');
});

test('login sets auth state on success', async () => {
    api.post.mockResolvedValueOnce({
        data: {
            user:         { id: 1, username: 'admin', email: 'test@test.com', role: 'admin' },
            accessToken:  'fake-access',
            refreshToken: 'fake-refresh',
        },
    });

    renderWithAuth();
    fireEvent.click(screen.getByText('Login'));

    await waitFor(() => {
        expect(screen.getByTestId('is-auth').textContent).toBe('true');
        expect(screen.getByTestId('username').textContent).toBe('admin');
    });
});

test('login sets error on failure', async () => {
    api.post.mockRejectedValueOnce({
        response: { data: { message: 'Invalid credentials' } },
    });

    renderWithAuth();
    fireEvent.click(screen.getByText('Login'));

    await waitFor(() => {
        expect(screen.getByTestId('error').textContent).toBe('Invalid credentials');
        expect(screen.getByTestId('is-auth').textContent).toBe('false');
    });
});

test('logout clears auth state', async () => {
    api.post
        .mockResolvedValueOnce({
            data: { user: { id: 1, username: 'admin', email: 'a@b.com', role: 'admin' }, accessToken: 'tok', refreshToken: 'ref' },
        })
        .mockResolvedValueOnce({ data: { success: true } }); // logout call

    renderWithAuth();
    fireEvent.click(screen.getByText('Login'));
    await waitFor(() => expect(screen.getByTestId('is-auth').textContent).toBe('true'));

    fireEvent.click(screen.getByText('Logout'));
    await waitFor(() => expect(screen.getByTestId('is-auth').textContent).toBe('false'));
});
