import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const WRITE_ROLES = new Set(['referee', 'organizer', 'admin']);

export const setupSocketHandlers = (io) => {
  // Authenticate socket connections
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      // Allow unauthenticated connections — they can only join read-only rooms
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = await User.findById(decoded.id);
      if (!socket.user) {
        return next(new Error('Utilisateur introuvable'));
      }
    } catch {
      return next(new Error('Token invalide'));
    }
    next();
  });

  io.on('connection', (socket) => {
    const isAuthenticated = !!socket.user;
    const canWrite = isAuthenticated && WRITE_ROLES.has(socket.user.role);

    // Join match room — read-only (spectators) OK; scoring updates only sent by server
    socket.on('match:join', (matchId) => {
      if (typeof matchId !== 'string' || matchId.length > 64) return;
      socket.join(`match:${matchId}`);
    });

    socket.on('match:leave', (matchId) => {
      socket.leave(`match:${matchId}`);
    });

    // Join tournament room for bracket updates
    socket.on('tournament:join', (tournamentId) => {
      if (typeof tournamentId !== 'string' || tournamentId.length > 64) return;
      socket.join(`tournament:${tournamentId}`);
    });

    socket.on('tournament:leave', (tournamentId) => {
      socket.leave(`tournament:${tournamentId}`);
    });

    // Referees can request a score refresh for a match room
    socket.on('match:requestRefresh', (matchId, callback) => {
      if (!canWrite) {
        if (typeof callback === 'function') callback({ error: 'Non autorisé' });
        return;
      }
      // The actual data is served via REST; this is just a broadcast trigger
      socket.to(`match:${matchId}`).emit('match:refresh');
      if (typeof callback === 'function') callback({ ok: true });
    });

    socket.on('disconnect', () => {
      // cleanup handled by socket.io automatically
    });
  });
};
