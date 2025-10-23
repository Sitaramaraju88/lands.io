import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import './board.css';

const BOARD_SIZE = 40;
const PROPERTY_COST = 200;

const CITY_GROUPS = [
  { state: "Maharashtra", cities: ["Mumbai", "Pune", "Nagpur"] },
  { state: "Tamil Nadu", cities: ["Chennai", "Coimbatore", "Madurai"] },
  { state: "Karnataka", cities: ["Bengaluru", "Mysuru", "Mangalore"] },
  { state: "West Bengal", cities: ["Kolkata", "Howrah", "Durgapur"] },
  { state: "Uttar Pradesh", cities: ["Lucknow", "Kanpur", "Agra"] },
  { state: "Gujarat", cities: ["Ahmedabad", "Surat", "Vadodara"] },
  { state: "Rajasthan", cities: ["Jaipur", "Jodhpur", "Udaipur"] },
  { state: "Telangana", cities: ["Hyderabad", "Warangal", "Nizamabad"] },
];

const CORNERS = ["START", "JAIL", "JURY", "PRISON"];

// Build the board spaces array
let boardSpaces = [];
for (let i = 0; i < BOARD_SIZE; i++) {
  if (i === 0) boardSpaces.push({ type: "corner", name: CORNERS[0] });
  else if (i === 10) boardSpaces.push({ type: "corner", name: CORNERS[1] });
  else if (i === 20) boardSpaces.push({ type: "corner", name: CORNERS[2] });
  else if (i === 30) boardSpaces.push({ type: "corner", name: CORNERS[3] });
  else if ([5, 15, 25, 35].includes(i)) boardSpaces.push({ type: "railway", name: "Railway Station" });
  else if (i === 1) boardSpaces.push({ type: "named", name: "Dadar" });
  else if (i === 3) boardSpaces.push({ type: "named", name: "Bandra" });
  else if (i === 6) boardSpaces.push({ type: "named", name: "Pune" });
  else if (i === 8) boardSpaces.push({ type: "named", name: "Nashik" });
  else if (i === 9) boardSpaces.push({ type: "named", name: "Nagpur" });
  else if (i === 11) boardSpaces.push({ type: "named", name: "Kolkata" });
  else if (i === 12) boardSpaces.push({ type: "college", name: "College" });
  else if (i === 13) boardSpaces.push({ type: "named", name: "Patna" });
  else if (i === 14) boardSpaces.push({ type: "named", name: "Ranchi" });
  else if (i === 16) boardSpaces.push({ type: "named", name: "Jaipur" });
  else if (i === 18) boardSpaces.push({ type: "named", name: "Lucknow" });
  else if (i === 19) boardSpaces.push({ type: "named", name: "Kanpur" });
  else if (i === 21) boardSpaces.push({ type: "named", name: "Ahmedabad"});
  else if (i === 22) boardSpaces.push({ type: "named", name: "Surat" });
  else if (i === 23) boardSpaces.push({ type: "named", name: "Vadodara" });
  else if (i === 26) boardSpaces.push({ type: "named", name: "Vizag" });
  else if (i === 27) boardSpaces.push({ type: "named", name: "Hyderabad" });
  else if (i === 28) boardSpaces.push({ type: "school", name: "School" });
  else if (i === 29) boardSpaces.push({ type: "named", name: "Warangal" });
  else if (i === 31) boardSpaces.push({ type: "named", name: "GandhiNagar" });
  else if (i === 32) boardSpaces.push({ type: "named", name: "Bengaluru" });
  else if (i === 34) boardSpaces.push({ type: "named", name: "Mysuru" }); 
  else if (i === 37) boardSpaces.push({ type: "named", name: "Delhi" });
  else if (i === 39) boardSpaces.push({ type: "named", name: "Mumbai"});   
  else if ([2, 17, 33].includes(i)) boardSpaces.push({ type: "chest", name: "Community Chest" });
  else if ([7, 24, 36].includes(i)) boardSpaces.push({ type: "luck", name: "Luck Card" });
  else if (i === 4) boardSpaces.push({ type: "tax", name: "Income Tax" });
  else {
    boardSpaces.push({ type: "empty", name: "" });
  }
}

const CHEST_CARDS = [
  "Bank error in your favor. Collect $200.",
  "Doctor's fees. Pay $50.",
  "You inherit $100.",
  "Pay hospital fees of $100.",
  "Receive $25 consultancy fee.",
  "Life insurance matures. Collect $100.",
  "Pay school fees of $50.",
  "You win a crossword competition. Collect $100."
];

const LUCK_CARDS = [
  "Advance to Start (Collect $200).",
  "Go to Jail. Do not pass Start, do not collect $200.",
  "Pay poor tax of $15.",
  "Your building loan matures. Receive $150.",
  "You have won a lottery. Collect $50.",
  "Pay speeding fine of $15.",
  "Go back 3 spaces.",
  "Collect $20 from each player."
];

export function GameBoard({ room }) {
  const navigate = useNavigate();
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [dice, setDice] = useState({ dice1: 1, dice2: 1 });
  const [card, setCard] = useState(null);

  const [players, setPlayers] = useState(
    room?.players?.map((p, idx) => ({
      ...p,
      position: 0,
      color: p.color || (idx === 0 ? '#FF0000' : '#0000FF'),
      money: room?.startingMoney || 1500,
      id: idx,
    })) || []
  );

  const [ownership, setOwnership] = useState(Array(BOARD_SIZE).fill(null));

  const rollDice = () => {
    if (players.length === 0) return;
    const landingPlayer = currentPlayer;

    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    setDice({ dice1, dice2 });

    const newPosition = (players[landingPlayer].position + dice1 + dice2) % BOARD_SIZE;
    const newPlayers = [...players];
    newPlayers[landingPlayer].position = newPosition;
    setPlayers(newPlayers);

    const landedSpace = boardSpaces[newPosition];
    const canBuy =
      ["named", "school", "college", "railway"].includes(landedSpace.type) &&
      ownership[newPosition] === null;

    if (landedSpace.type === "chest") {
      const randomCard = CHEST_CARDS[Math.floor(Math.random() * CHEST_CARDS.length)];
      setCard({ type: "Community Chest", text: randomCard, landedBy: landingPlayer });
    } else if (landedSpace.type === "luck") {
      const randomCard = LUCK_CARDS[Math.floor(Math.random() * LUCK_CARDS.length)];
      setCard({ type: "Luck Card", text: randomCard, landedBy: landingPlayer });
    } else if (canBuy) {
      setCard({
        type: landedSpace.name,
        text: `Do you want to buy ${landedSpace.name}?`,
        canBuy: true,
        landIndex: newPosition,
        landedBy: landingPlayer
      });
    } else {
      setCard(null);
    }

    // Advance turn after action decision is created
    setCurrentPlayer((landingPlayer + 1) % players.length);
  };

  // Function to check if player is bankrupt after a transaction
  const checkBankruptcy = (playerId) => {
    const player = players.find(p => p.id === playerId);
    
    if (player && player.money < 0) {
      // Show bankruptcy options
      setCard({
        type: "Financial Trouble",
        text: `You have negative funds (₹${player.money}). You need to sell properties or declare bankruptcy.`,
        isBankruptcy: true,
        playerId: playerId,
        properties: ownership
          .map((ownerId, idx) => ownerId === playerId ? {index: idx, name: boardSpaces[idx].name} : null)
          .filter(Boolean)
      });
      return true;
    }
    return false;
  };

  // Function to handle selling a property
  const handleSellProperty = (propertyIndex) => {
    if (card && card.isBankruptcy) {
      const playerId = card.playerId;
      
      // Update ownership
      const newOwnership = [...ownership];
      newOwnership[propertyIndex] = null;
      setOwnership(newOwnership);
      
      // Credit player with property sale (at half price)
      const newPlayers = [...players];
      const playerIndex = newPlayers.findIndex(p => p.id === playerId);
      if (playerIndex !== -1) {
        const salePrice = PROPERTY_COST / 2;
        newPlayers[playerIndex].money += salePrice;
        setPlayers(newPlayers);
        
        // Check if player is still bankrupt
        if (newPlayers[playerIndex].money >= 0) {
          setCard(null); // Player has recovered
        } else {
          // Update bankruptcy card with new properties list
          setCard({
            ...card,
            text: `You still have negative funds (₹${newPlayers[playerIndex].money}). Sell more properties or declare bankruptcy.`,
            properties: newOwnership
              .map((ownerId, idx) => ownerId === playerId ? {index: idx, name: boardSpaces[idx].name} : null)
              .filter(Boolean)
          });
        }
      }
    }
  };

  // Function to declare bankruptcy
  const declareBankruptcy = (playerId) => {
    // Free all properties owned by this player
    const newOwnership = ownership.map(owner => owner === playerId ? null : owner);
    setOwnership(newOwnership);
    
    // Set player money to 0
    const newPlayers = [...players];
    const playerIndex = newPlayers.findIndex(p => p.id === playerId);
    if (playerIndex !== -1) {
      newPlayers[playerIndex].money = 0;
      setPlayers(newPlayers);
    }
    
    setCard(null);
  };

  const handleBuyLand = (landIndex, playerId) => {
    if (ownership[landIndex] !== null) return; // already owned
    
    const newPlayers = [...players];
    const playerIndex = newPlayers.findIndex(p => p.id === playerId);
    
    if (playerIndex === -1) return;
    
    // Check if player has enough money
    if (newPlayers[playerIndex].money < PROPERTY_COST) {
      setCard({
        type: "Insufficient Funds",
        text: `You don't have enough money to buy this property. You need ₹${PROPERTY_COST} but only have ₹${newPlayers[playerIndex].money}.`,
      });
      return;
    }
    
    const newOwnership = [...ownership];
    newOwnership[landIndex] = playerId;
    setOwnership(newOwnership);
    
    newPlayers[playerIndex].money -= PROPERTY_COST;
    setPlayers(newPlayers);
    setCard(null);
    
    // Check if player is now bankrupt
    checkBankruptcy(playerId);
  };

  const handleLeaveGame = () => navigate("/");

  const ownedPropertyItems = ownership
    .map((ownerId, idx) =>
      ownerId !== null ? (
        <div key={idx} className="property-item">
          <span className="property-name">{boardSpaces[idx].name}</span>
          <span className="property-owner">
            {players[ownerId]?.name || `Player ${ownerId + 1}`}
          </span>
        </div>
      ) : null
    )
    .filter(Boolean);

  return (
    <div className="board-container" style={{ 
      display: 'flex', 
      flexDirection: 'row',
      gap: 0,
      padding: 0,
      margin: 0,
      justifyContent: 'center',
      alignItems: 'center',
      width: '100vw',
      height: '100vh'
    }}>
      <div className="game-board" style={{
        margin: 0,
        borderTopRightRadius: 0,
        borderBottomRightRadius: 0
      }}>
        {boardSpaces.map((space, index) => (
          <BoardSpace
            key={index}
            index={index}
            type={space.type}
            name={space.name}
            owner={ownership[index]}
            players={players.filter(p => p.position === index)}
          />
        ))}

        {!card && (
          <div className="center-area">
            <h2>{players[currentPlayer]?.name || `Player ${currentPlayer + 1}`}'s Turn</h2>
            <div className="dice-container">
              <Dice value={dice.dice1} />
              <Dice value={dice.dice2} />
            </div>
            <button className="roll-btn" onClick={rollDice}>Roll Dice</button>
          </div>
        )}
      </div>

      <div className="control-panel" style={{
        margin: 0,
        borderTopLeftRadius: 0,
        borderBottomLeftRadius: 0
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: '#1e293b' }}>Players</h2>
        {players.map(player => {
          const propsOwned = ownership
            .map((o, idx) => (o === player.id ? boardSpaces[idx].name : null))
            .filter(Boolean);
          return (
            <div
              className={`player-stats${currentPlayer === player.id ? " player-stats-current" : ""}`}
              key={player.id}
            >
              <h3>{player.name || `Player ${player.id + 1}`}</h3>
              <div className="money">${player.money.toLocaleString()}</div>
              <div className="info">Position: {player.position}</div>
              <div className="info">Properties: {propsOwned.length ? propsOwned.join(", ") : "None"}</div>
            </div>
          );
        })}

        <div style={{ marginTop: "2rem" }}>
          <h3 style={{ marginBottom: "1rem", color: '#1e293b' }}>All Properties</h3>
          <div className="properties-window">
            {ownedPropertyItems.length ? ownedPropertyItems : (
              <div style={{ color: "#64748b", textAlign: 'center', padding: '1rem' }}>
                No properties owned yet
              </div>
            )}
          </div>
        </div>

        <button className="leave-game-btn" onClick={handleLeaveGame}>Leave Game</button>
      </div>

      {card && (
        <div className="card-overlay">
          <div className="card-modal">
            <button onClick={() => setCard(null)} className="close-button" aria-label="Close">
              ×
            </button>
            <h2 className="card-title">{card.type}</h2>
            <div className="card-content">
              <p>{card.text}</p>
              
              {card.canBuy && (
                <button
                  className="buy-btn"
                  onClick={() => handleBuyLand(card.landIndex, card.landedBy)}
                >
                  Buy for ₹{PROPERTY_COST}
                </button>
              )}
              
              {card.isBankruptcy && (
                <div className="bankruptcy-options">
                  <h3>Your Properties:</h3>
                  {card.properties && card.properties.length > 0 ? (
                    <div className="property-sell-list">
                      {card.properties.map((property) => (
                        <button 
                          key={property.index} 
                          className="sell-property-btn"
                          onClick={() => handleSellProperty(property.index)}
                        >
                          Sell {property.name} for ₹{PROPERTY_COST/2}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p>You have no properties to sell.</p>
                  )}
                  
                  <button 
                    className="bankruptcy-btn" 
                    onClick={() => declareBankruptcy(card.playerId)}
                  >
                    Declare Bankruptcy
                  </button>
                </div>
              )}
            </div>
            {!card.isBankruptcy && (
              <button className="card-close-btn" onClick={() => setCard(null)}>
                Close
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function BoardSpace({ index, type, name, owner, players }) {
  const getGridPosition = (i) => {
    if (i <= 10) return { col: i + 1, row: 11 };          // bottom row
    if (i <= 19) return { col: 11, row: 11 - (i - 10) };  // right column up
    if (i <= 30) return { col: 11 - (i - 20), row: 1 };   // top row right->left
    return { col: 1, row: 1 + (i - 30) };                 // left column down
  };
  const pos = getGridPosition(index);

  return (
    <div className={`board-space ${type}`} style={{ gridColumn: pos.col, gridRow: pos.row }}>
      <div style={{ fontSize: '0.6rem', opacity: 0.7, marginBottom: '2px' }}>{index}</div>
      <div style={{ fontSize: '0.7rem', fontWeight: 'bold', textAlign: 'center', lineHeight: '1.1', marginBottom: '4px' }}>
        {name}
      </div>
      <div style={{ display: 'flex', gap: '2px', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        {players.map(p => (
          <div
            key={p.id}
            className="player-icon"
            style={{
              backgroundColor: p.color,
              border: `2px solid ${p.color}`,
              filter: 'brightness(0.9)'
            }}
            title={p.name || `Player ${p.id + 1}`}
          />
        ))}
      </div>
      {owner !== null && (
        <div style={{
          position: 'absolute',
          bottom: '2px',
          right: '2px',
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: players.find(p => p.id === owner)?.color || '#666',
          border: '1px solid white',
          boxShadow: '0 1px 2px rgba(0,0,0,0.3)'
        }} />
      )}
    </div>
  );
}

function Dice({ value }) {
  return <div className="dice">{value}</div>;
}