import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { createRoom, getPublicRooms, getRoom } from './room';
import { GameBoard } from './board'; // Add this import
import './App.css'; // Create this for custom styles

// Modal component
function Modal({ children, onClose }) {
  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      background: "rgba(0,0,0,0.9)",
      backdropFilter: "blur(8px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      transition: "background 0.3s ease"
    }}>
      <div style={{
        width: "600px", // Increased width to prevent side scroll
        maxHeight: "90vh",
        position: "relative",
        animation: "modalFadeIn 0.3s ease"
      }}>
        <div className="modal-content" style={{
          background: "#7c3aed",
          padding: "2rem",
          borderRadius: "16px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          scrollbarWidth: "thin",
          scrollbarColor: "#ffffff40 transparent",
          overflowY: "auto", // Move overflow to inner div
          maxHeight: "80vh"  // Limit height of inner div
        }}>
          <button onClick={onClose} style={{
            position: "sticky",
            top: 0,
            right: 10,
            background: "transparent",
            border: "none",
            fontSize: "1.5rem",
            cursor: "pointer",
            color: "white",
            float: "right"
          }}>&times;</button>
          {children}
        </div>
      </div>
    </div>
  );
}

// Component to search for existing rooms
function SearchRooms({ onSearchClick }) {
  return (
    <div style={{ flex: 1, marginRight: "1rem", background: "#f3f4f6", padding: "1.5rem", borderRadius: "10px" }}>
      <h3>Search for Existing Rooms</h3>
      <button
        style={{ padding: "0.5rem 1rem", background: "#2563eb", color: "#fff", border: "none", borderRadius: "6px" }}
        onClick={onSearchClick}
      >
        Search
      </button>
    </div>
  );
}

// Modal content for searching rooms
function SearchModalContent() {
  const [roomId, setRoomId] = useState("");
  const [message, setMessage] = useState("");
  const [foundRooms, setFoundRooms] = useState([]);

  const handleSearch = () => {
    try {
      const allRooms = getPublicRooms(); // Get all rooms
      
      if (roomId.trim() === "") {
        // Only show public rooms when no search term
        const publicRooms = allRooms.filter(room => !room.isPrivate);
        setFoundRooms(publicRooms);
        setMessage(publicRooms.length > 0 
          ? `Found ${publicRooms.length} public room(s)` 
          : "No public rooms available");
        return;
      }

      // Search by exact code or name (show both public and private)
      const searchResults = allRooms.filter(room => 
        room.code.toLowerCase() === roomId.toLowerCase() || 
        room.name.toLowerCase().includes(roomId.toLowerCase())
      );

      if (searchResults.length === 0) {
        setMessage("No rooms found matching your search.");
        setFoundRooms([]);
      } else {
        setMessage(`Found ${searchResults.length} room(s)`);
        setFoundRooms(searchResults);
      }
    } catch (error) {
      setMessage(error.message);
      setFoundRooms([]);
    }
  };

  // Add useEffect to load rooms when component mounts
  useEffect(() => {
    const initialSearch = () => {
      handleSearch();
    };
    initialSearch();
  }, [handleSearch]); // Add handleSearch to dependency array

  return (
    <div>
      <h3 style={{ marginBottom: '1.5rem' }}>Search for a Room</h3>
      <div style={{ display: 'flex', marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="Enter room code or name"
          value={roomId}
          onChange={e => {
            setRoomId(e.target.value);
            setMessage("");
          }}
          style={{ 
            flex: 1,
            padding: '0.75rem',
            borderRadius: '8px',
            border: 'none',
            fontSize: '1rem'
          }}
        />
        <button
          onClick={handleSearch}
          style={{ 
            marginLeft: '1rem',
            padding: '0.75rem 1.5rem',
            background: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            cursor: 'pointer'
          }}
        >
          Search
        </button>
      </div>

      {message && (
        <p style={{ 
          marginBottom: '1rem',
          color: message.includes("Found") ? '#22c55e' : '#ef4444'
        }}>
          {message}
        </p>
      )}

      {foundRooms.length > 0 && (
        <div style={{ 
          maxHeight: '300px',
          overflowY: 'auto',
          padding: '0.5rem'
        }}>
          {foundRooms.map(room => (
            <div
              key={room.code}
              style={{
                background: 'rgba(255,255,255,0.1)',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '0.5rem',
                cursor: 'pointer',
                transition: 'background 0.2s',
                ':hover': {
                  background: 'rgba(255,255,255,0.2)'
                }
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ marginBottom: '0.5rem' }}>{room.name}</h4>
                  <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                    Code: {room.code} | Players: {room.players.length}/{room.maxPlayers}
                  </p>
                </div>
                <button
                  onClick={() => {
                    // TODO: Implement join room functionality
                    console.log('Joining room:', room.code);
                  }}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#22c55e',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                  disabled={room.players.length >= room.maxPlayers}
                >
                  {room.players.length >= room.maxPlayers ? 'Full' : 'Join'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Add this new component for room settings
function RoomSettingsModal({ onClose, onCreateRoom }) {
  const [settings, setSettings] = useState({
    roomName: "",
    maxPlayers: 4,
    startingMoney: 1500,
    isPrivate: false,
    password: ""
  });

  const handleCreate = () => {
    if (!settings.roomName.trim()) {
      alert("Please enter a room name");
      return;
    }

    if (settings.isPrivate && !settings.password.trim()) {
      alert("Private rooms require a password");
      return;
    }

    // If room is not private, ensure password is empty
    const finalSettings = {
      ...settings,
      password: settings.isPrivate ? settings.password : ""
    };

    onCreateRoom(finalSettings);
  };

  return (
    <div style={{
      background: '#7c3aed',
      color: 'white',
      padding: '2rem',
      borderRadius: '16px',
      width: '100%',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
    }}>
      <h2 style={{ 
        fontSize: '2rem', 
        marginBottom: '2rem', 
        textAlign: 'center'
      }}>
        Room Settings
      </h2>
      
      {/* Room Name input */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ 
          display: 'block', 
          marginBottom: '0.5rem',
          fontSize: '1.1rem'
        }}>
          Room Name
        </label>
        <input
          type="text"
          value={settings.roomName}
          onChange={(e) => setSettings({ ...settings, roomName: e.target.value })}
          style={{ 
            width: '100%',
            padding: '0.75rem',
            borderRadius: '8px',
            border: 'none',
            fontSize: '1rem'
          }}
        />
      </div>

      {/* Password input - only show if room is private */}
      {settings.isPrivate && (
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '0.5rem',
            fontSize: '1.1rem'
          }}>
            Room Password
          </label>
          <input
            type="password"
            value={settings.password}
            onChange={(e) => setSettings({ ...settings, password: e.target.value })}
            placeholder="Required for private rooms"
            style={{ 
              width: '100%',
              padding: '0.75rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '1rem',
              backgroundColor: 'white'
            }}
            required
          />
        </div>
      )}

      {/* Update Max Players select */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ 
          display: 'block', 
          marginBottom: '0.5rem',
          fontSize: '1.1rem'
        }}>
          Max Players
        </label>
        <select
          value={settings.maxPlayers}
          onChange={(e) => setSettings({ ...settings, maxPlayers: Number(e.target.value) })}
          style={{ 
            width: '100%',
            padding: '0.75rem',
            borderRadius: '8px',
            border: 'none',
            fontSize: '1rem',
            backgroundColor: 'white'
          }}
        >
          <option value={1}>1 Player (Test Mode)</option>
          <option value={2}>2 Players</option>
          <option value={3}>3 Players</option>
          <option value={4}>4 Players</option>
          <option value={6}>6 Players</option>
        </select>
      </div>

      {/* Starting Money select */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ 
          display: 'block', 
          marginBottom: '0.5rem',
          fontSize: '1.1rem'
        }}>
          Starting Money
        </label>
        <select
          value={settings.startingMoney}
          onChange={(e) => setSettings({ ...settings, startingMoney: Number(e.target.value) })}
          style={{ 
            width: '100%',
            padding: '0.75rem',
            borderRadius: '8px',
            border: 'none',
            fontSize: '1rem',
            backgroundColor: 'white'
          }}
        >
          <option value={1000}>$1,000</option>
          <option value={1500}>$1,500</option>
          <option value={2000}>$2,000</option>
        </select>
      </div>

      {/* Private Room checkbox */}
      <div style={{ marginBottom: '2rem' }}>
        <label style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem',
          fontSize: '1.1rem'
        }}>
          <input
            type="checkbox"
            checked={settings.isPrivate}
            onChange={(e) => setSettings({ ...settings, isPrivate: e.target.checked })}
            style={{ 
              width: '20px', 
              height: '20px' 
            }}
          />
          Private Room
        </label>
      </div>

      {/* Buttons */}
      <div style={{ 
        display: 'flex', 
        gap: '1rem', 
        justifyContent: 'flex-end'
      }}>
        <button
          onClick={onClose}
          style={{ 
            padding: '0.75rem 1.5rem',
            background: '#4b5563',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            cursor: 'pointer'
          }}
        >
          Cancel
        </button>
        <button
          onClick={handleCreate}
          style={{ 
            padding: '0.75rem 1.5rem',
            background: '#22c55e',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            cursor: 'pointer'
          }}
        >
          Create Room
        </button>
      </div>
    </div>
  );
}

// NameColorModal component for name and color selection
function NameColorModal({ onSubmit, onClose }) {
  const [name, setName] = useState("Player 1");
  const [color, setColor] = useState("#FF0000");

  return (
    <Modal onClose={onClose}>
      <div style={{ textAlign: "center" }}>
        <h2>Enter your name and choose a color</h2>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Your name"
          style={{ padding: "0.5rem", borderRadius: "6px", marginBottom: "1rem", width: "80%" }}
        />
        <div style={{ margin: "1rem 0" }}>
          <label style={{ marginRight: "1rem" }}>Pick your color:</label>
          <input
            type="color"
            value={color}
            onChange={e => setColor(e.target.value)}
            style={{ width: "40px", height: "40px", border: "none", background: "none" }}
          />
        </div>
        <button
          onClick={() => {
            // When the player submits their name (in NameColorModal or similar)
            localStorage.setItem("playerName", name);

            onSubmit(name, color)
          }}
          style={{ padding: "0.5rem 1rem", background: "#22c55e", color: "#fff", border: "none", borderRadius: "6px" }}
        >
          Continue
        </button>
      </div>
    </Modal>
  );
}

// Modify the CreateRoom component to use the modal
function CreateRoom() {
  const [showSettings, setShowSettings] = useState(false);
  const [showNameColor, setShowNameColor] = useState(false);
  const [pendingSettings, setPendingSettings] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleCreateRoom = (settings) => {
    setPendingSettings(settings);
    setShowNameColor(true);
  };

  const handleNameColorSubmit = (name, color) => {
    try {
      const newRoom = createRoom(
        { ...pendingSettings },
        name,
        color
      );
      setShowSettings(false);
      setShowNameColor(false);
      setPendingSettings(null);
      navigate(`/game/${newRoom.code}`);
    } catch (err) {
      setError(err.message);
      alert(err.message);
    }
  };

  return (
    <>
      <div style={{ 
        flex: 1, 
        marginLeft: "1rem", 
        background: "#f3f4f6", 
        padding: "1.5rem", 
        borderRadius: "10px" 
      }}>
        <h3>Create a New Room</h3>
        <button
          onClick={() => setShowSettings(true)}
          style={{ 
            padding: "0.5rem 1rem", 
            background: "#22c55e", 
            color: "#fff", 
            border: "none", 
            borderRadius: "6px" 
          }}
        >
          Create Room
        </button>
      </div>

      {showSettings && (
        <Modal onClose={() => setShowSettings(false)}>
          <RoomSettingsModal 
            onClose={() => setShowSettings(false)}
            onCreateRoom={handleCreateRoom}
          />
        </Modal>
      )}

      {showNameColor && (
        <NameColorModal
          onSubmit={handleNameColorSubmit}
          onClose={() => setShowNameColor(false)}
        />
      )}

      {error && (
        <div style={{ color: 'red', marginTop: '1rem' }}>
          {error}
        </div>
      )}
    </>
  );
}

function Lobby() {
  const [showSearchModal, setShowSearchModal] = useState(false);

  return (
    <div style={{ textAlign: "center" }}>
      <h1 style={{ 
        color: "#d725ebff", 
        fontSize: "4rem", 
        fontWeight: "bold",
        margin: "2rem 0 3rem",
        textShadow: "2px 2px 4px rgba(0,0,0,0.2)"
      }}>
        lands.io
      </h1>
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "flex-start", 
        gap: "2rem", 
        margin: "2rem 0" 
      }}>
        <SearchRooms onSearchClick={() => setShowSearchModal(true)} />
        <CreateRoom />
      </div>
      <Link to="/game">Start Game</Link>
      {showSearchModal && (
        <Modal onClose={() => setShowSearchModal(false)}>
          <SearchModalContent />
        </Modal>
      )}
    </div>
  );
}

function GameRoom() {
  const { roomCode } = useParams();
  const [room, setRoom] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [card, setCard] = useState(null); // Add card state
  const navigate = useNavigate();

  useEffect(() => {
    // Get room data when component mounts
    const roomData = getRoom(roomCode);
    if (!roomData) {
      alert("Room not found!");
      navigate("/");
      return;
    }
    setRoom(roomData);
  }, [roomCode, navigate]);

  // ADD THIS CHECK:
  if (!room) {
    return <div>Loading...</div>;
  }

  const handleStartGame = () => {
    setGameStarted(true);
  };

  const currentUserName = localStorage.getItem("playerName");
  const isCreator = room.players[0]?.name === currentUserName;

  // Show waiting message or start button
  if (!gameStarted) {
    return (
      <div className="game-room-root">
        {/* Left Sidebar */}

        {/* Center Board */}
        <div className="game-board-center" style={{ flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <h2>Waiting for players to join...</h2>
          <p>
            {room.players.length} / {room.maxPlayers} players joined.
          </p>
          {isCreator && (
            <button
              onClick={handleStartGame}
              style={{
                padding: "0.75rem 2rem",
                background: "#22c55e",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                fontSize: "1.2rem",
                marginTop: "2rem"
              }}
            >
              Start Game Now
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="game-room-root" style={{
      display: "flex",
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "center",
      minHeight: "100vh",
      minWidth: "100vw",
      width: "100vw",
      height: "100vh",
      background: "linear-gradient(135deg, #18181b 0%, #312e81 100%)"
    }}>
      <div className="game-board-center">
        <GameBoard room={room} />
      </div>
      {/* Control panel should be rendered as a sibling, not inside GameBoard */}
    </div>
  );
}



function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Lobby />} />
        <Route path="/game/:roomCode" element={<GameRoom />} />
      </Routes>
    </Router>
  );
}

export default App;