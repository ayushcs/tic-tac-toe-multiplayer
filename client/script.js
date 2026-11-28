// script.js
const socket = io("https://tic-tac-toe-5638.netlify.app"); // placeholder, will be replaced with Netlify URL later

let isHost = false;
let roomId = null;
let mySymbol = null;

const boardDiv = document.getElementById("board");
const statusDiv = document.getElementById("status");
const hostBtn = document.getElementById("hostBtn");
const joinBtn = document.getElementById("joinBtn");
const roomInput = document.getElementById("roomInput");

let board = Array(9).fill(null);
function renderBoard() {
  boardDiv.innerHTML = "";
  board.forEach((cell, idx) => {
    const cellDiv = document.createElement("div");
    cellDiv.className = "cell";
    cellDiv.dataset.idx = idx;
    cellDiv.textContent = cell || "";
    cellDiv.addEventListener("click", onCellClick);
    boardDiv.appendChild(cellDiv);
  });
}
function onCellClick(e) {
  const idx = e.target.dataset.idx;
  if (!mySymbol || board[idx]) return;
  if (mySymbol !== currentTurn) return;
  socket.emit("move", { room: roomId, idx: Number(idx), symbol: mySymbol });
}
let currentTurn = null;
socket.on("roomCreated", (data) => {
  roomId = data.room;
  isHost = true;
  mySymbol = "X";
  currentTurn = "X";
  statusDiv.textContent = `Room created. Share ID: ${roomId}`;
});
socket.on("roomJoined", (data) => {
  roomId = data.room;
  isHost = false;
  mySymbol = "O";
  currentTurn = "X";
  statusDiv.textContent = `Joined room ${roomId}. Waiting for host...`;
});
socket.on("startGame", (data) => {
  statusDiv.textContent = `Game started. You are ${mySymbol}`;
  renderBoard();
});
socket.on("moveMade", (data) => {
  const { idx, symbol } = data;
  board[idx] = symbol;
  currentTurn = symbol === "X" ? "O" : "X";
  renderBoard();
  const winner = checkWinner();
  if (winner) {
    statusDiv.textContent = `${winner} wins!`;
    socket.emit("gameOver", { room: roomId, winner });
  } else if (board.every((c) => c)) {
    statusDiv.textContent = `Draw!`;
    socket.emit("gameOver", { room: roomId, winner: null });
  } else {
    statusDiv.textContent = `Turn: ${currentTurn}`;
  }
});
socket.on("gameOver", (data) => {
  const { winner } = data;
  statusDiv.textContent = winner ? `${winner} wins!` : "Draw!";
});
function checkWinner() {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c])
      return board[a];
  }
  return null;
}
hostBtn.addEventListener("click", () => {
  socket.emit("createRoom");
});
joinBtn.addEventListener("click", () => {
  roomInput.style.display = "inline";
  joinBtn.disabled = true;
  hostBtn.disabled = true;
  const join = () => {
    const id = roomInput.value.trim();
    if (id) socket.emit("joinRoom", { room: id });
  };
  roomInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") join();
  });
});
renderBoard();
