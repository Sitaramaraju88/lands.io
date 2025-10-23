const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json()); // For parsing application/json

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // For development, allow all origins
    methods: ["GET", "POST"]
  }
});

// Connect to MongoDB
mongoose.connect('mongodb+srv://<username>:<password>@<cluster-url>.mongodb.net/mygame?retryWrites=true&w=majority', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Define a User schema
const UserSchema = new mongoose.Schema({
  username: String,
  score: Number
});
const User = mongoose.model('User', UserSchema);

// In-memory game rooms (for demo)
const rooms = {};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join a room
  socket.on('joinRoom', ({ roomId, player }) => {
    if (!rooms[roomId]) {
      rooms[roomId] = { players: [], state: {} };
    }
    rooms[roomId].players.push({ ...player, id: socket.id });
    socket.join(roomId);
    io.to(roomId).emit('roomUpdate', rooms[roomId]);
  });

  // Handle player move
  socket.on('playerMove', ({ roomId, move }) => {
    // Update game state here (for demo, just broadcast move)
    io.to(roomId).emit('playerMoved', move);
  });

  // Leave room
  socket.on('leaveRoom', ({ roomId }) => {
    if (rooms[roomId]) {
      rooms[roomId].players = rooms[roomId].players.filter(p => p.id !== socket.id);
      io.to(roomId).emit('roomUpdate', rooms[roomId]);
      if (rooms[roomId].players.length === 0) {
        delete rooms[roomId];
      }
    }
    socket.leave(roomId);
  });

  // Disconnect
  socket.on('disconnect', () => {
    // Remove player from all rooms
    for (const roomId in rooms) {
      rooms[roomId].players = rooms[roomId].players.filter(p => p.id !== socket.id);
      if (rooms[roomId].players.length === 0) {
        delete rooms[roomId];
      } else {
        io.to(roomId).emit('roomUpdate', rooms[roomId]);
      }
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Example usage in React
import { io } from "socket.io-client";
const socket = io("http://localhost:4000");

// Join a room
socket.emit('joinRoom', { roomId: "room1", player: { name: "Player 1" } });

// Listen for updates
socket.on('roomUpdate', (room) => {
  // Update your state with new room info
});

// Example: Save user data
app.post('/api/user', async (req, res) => {
  const { username, score } = req.body;
  const user = new User({ username, score });
  await user.save();
  res.json({ success: true });
});

// Example: Get all users
app.get('/api/users', async (req, res) => {
  const users = await User.find();
  res.json(users);
});