const express = require('express');
const https = require('https');
const fs = require('fs');
const app = express();
const io = require('socket.io');
const path = require('path');

const PORT = process.env.PORT || 3001;

// SSL Certificate
const options = {
  key: fs.readFileSync(path.join(__dirname, 'ssl', 'key.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'ssl', 'cert.pem'))
};

// Create HTTPS server
const server = https.createServer(options, app);
const socketIO = io(server);

// Serve static files
app.use(express.static('public'));

// Store rooms and their participants
const rooms = new Map();

socketIO.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join room
  socket.on('join-room', (roomId) => {
    console.log(`User ${socket.id} joining room ${roomId}`);

    // Check if room exists and has space
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }

    const room = rooms.get(roomId);

    if (room.size >= 2) {
      socket.emit('room-full');
      return;
    }

    socket.join(roomId);
    room.add(socket.id);
    socket.roomId = roomId;

    // Notify others in the room
    const otherUsers = Array.from(room).filter(id => id !== socket.id);

    if (otherUsers.length > 0) {
      // There's already someone in the room
      socket.emit('other-user', otherUsers[0]);
      socket.to(otherUsers[0]).emit('user-joined', socket.id);
    }

    console.log(`Room ${roomId} now has ${room.size} user(s)`);
  });

  // WebRTC signaling
  socket.on('offer', (payload) => {
    console.log('Sending offer to', payload.target);
    socketIO.to(payload.target).emit('offer', {
      sdp: payload.sdp,
      sender: socket.id
    });
  });

  socket.on('answer', (payload) => {
    console.log('Sending answer to', payload.target);
    socketIO.to(payload.target).emit('answer', {
      sdp: payload.sdp,
      sender: socket.id
    });
  });

  socket.on('ice-candidate', (payload) => {
    console.log('Sending ICE candidate to', payload.target);
    socketIO.to(payload.target).emit('ice-candidate', {
      candidate: payload.candidate,
      sender: socket.id
    });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);

    if (socket.roomId && rooms.has(socket.roomId)) {
      const room = rooms.get(socket.roomId);
      room.delete(socket.id);

      // Notify others in the room
      socket.to(socket.roomId).emit('user-disconnected', socket.id);

      // Clean up empty rooms
      if (room.size === 0) {
        rooms.delete(socket.roomId);
      }

      console.log(`Room ${socket.roomId} now has ${room.size} user(s)`);
    }
  });

  // Handle manual call end
  socket.on('end-call', () => {
    if (socket.roomId) {
      socket.to(socket.roomId).emit('call-ended');

      if (rooms.has(socket.roomId)) {
        const room = rooms.get(socket.roomId);
        room.delete(socket.id);

        if (room.size === 0) {
          rooms.delete(socket.roomId);
        }
      }

      socket.leave(socket.roomId);
      socket.roomId = null;
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`HTTPS Server running on port ${PORT}`);
  console.log(`Local: https://localhost:${PORT}`);
  console.log(`Network: https://10.200.200.61:${PORT}`);
  console.log('\n⚠️  Using self-signed certificate - you need to accept the security warning in browser');
});