import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const getSocket = () => {
    if (!socket) {
        socket = io(SOCKET_URL, {
            transports:         ['websocket', 'polling'],
            reconnectionAttempts: 5,
            reconnectionDelay:    1000,
            autoConnect:          true,
        });

        socket.on('connect',           () => console.log('[Socket] Connected:', socket.id));
        socket.on('disconnect', (reason) => console.log('[Socket] Disconnected:', reason));
        socket.on('connect_error',  (err) => console.warn('[Socket] Connection error:', err.message));
    }
    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export default getSocket;
