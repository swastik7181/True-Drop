const jwt = require('jsonwebtoken');

/**
 * Attaches socket.io auth + room-joining logic.
 * Each authenticated user joins a private room `user:<id>` so the server can
 * push targeted real-time notifications (e.g. "you are a matched donor").
 */
function initSocket(io) {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(); // allow anonymous connection (public request feed only)
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(); // invalid token -> treat as anonymous rather than hard-failing the socket
    }
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    socket.on('disconnect', () => {
      // no-op: room membership is cleaned up automatically by socket.io
    });
  });
}

module.exports = initSocket;
