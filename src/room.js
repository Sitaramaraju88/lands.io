// Room store
const rooms = new Map();

// Generate unique room code
export function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code;
  do {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  } while (rooms.has(code)); // Ensure unique code

  return code;
}

// Create new room
export function createRoom(settings, creatorName = "Player 1", creatorColor = "#FF0000") {
  // Validate settings
  if (!settings.roomName?.trim()) {
    throw new Error("Room name is required");
  }

  if (settings.isPrivate && !settings.password?.trim()) {
    throw new Error("Private rooms require a password");
  }

  const roomCode = generateRoomCode();

  // Create room object
  const newRoom = {
    code: roomCode,
    name: settings.roomName.trim(),
    maxPlayers: settings.maxPlayers,
    startingMoney: settings.startingMoney,
    isPrivate: settings.isPrivate,
    password: settings.password,
    players: [
      {
        id: 0,
        name: creatorName,
        color: creatorColor,
      }
    ],
    createdAt: new Date().toISOString(),
    status: 'waiting'
  };

  // Store room
  rooms.set(roomCode, newRoom);

  return newRoom;
}

// Get room by code
export function getRoom(code) {
  return rooms.get(code);
}

// Get all rooms
export function getAllRooms() {
  return Array.from(rooms.values())
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// Get all public rooms
export function getPublicRooms() {
  return getAllRooms().filter(room => !room.isPrivate);
}

// Join room
export function joinRoom(roomCode, playerData, password = "") {
  const room = rooms.get(roomCode);

  if (!room) {
    throw new Error("Room not found");
  }

  if (room.players.length >= room.maxPlayers) {
    throw new Error("Room is full");
  }

  if (room.isPrivate && password !== room.password) {
    throw new Error("Invalid password");
  }

  if (room.status !== 'waiting') {
    throw new Error("Game already in progress");
  }

  room.players.push(playerData);
  return room;
}

// Delete room
export function deleteRoom(roomCode) {
  return rooms.delete(roomCode);
}