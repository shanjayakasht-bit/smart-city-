let _io = null;

const init = (io) => {
    _io = io;
};

const getIO = () => {
    if (!_io) throw new Error('Socket.IO not initialized. Call init(io) first.');
    return _io;
};

module.exports = { init, getIO };
