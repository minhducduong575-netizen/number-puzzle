
  // Thứ tự đích: 1 đến 11 và ô trống ở cuối.
  const solvedBoard = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];
  let board = [...solvedBoard];
  let moves = 0;
  let seconds = 0;
  let timerId = null;
  let gameStarted = false;
  let gameFinished = false;
  let gameNumber = 0;

  const boardElement = document.getElementById("board");
  const startBtn = document.getElementById("startBtn");
  const timerElement = document.getElementById("timer");
  const messageElement = document.getElementById("message");
  const historyElement = document.getElementById("history");

  // Màu nền và màu chữ của từng ô.
  const tileColors = {
    1: ["bg-green-100", "text-green-500"],
    2: ["bg-red-100", "text-red-500"],
    3: ["bg-blue-100", "text-blue-500"],
    4: ["bg-purple-100", "text-purple-500"],
    5: ["bg-yellow-100", "text-yellow-500"],
    6: ["bg-pink-100", "text-pink-500"],
    7: ["bg-indigo-100", "text-indigo-500"],
    8: ["bg-gray-100", "text-gray-500"],
    9: ["bg-emerald-100", "text-emerald-500"],
    10: ["bg-amber-100", "text-amber-500"],
    11: ["bg-lime-100", "text-lime-500"]
  };

  function renderBoard() {
    boardElement.innerHTML = "";
    board.forEach((number, index) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile w-full";
      if (number === 0) {
        tile.classList.add("empty");
        tile.disabled = true;
        tile.setAttribute("aria-label", "Ô trống");
      } else {
        tile.classList.add(...tileColors[number]);
        tile.textContent = number;
        tile.setAttribute("aria-label", "Ô số " + number);
        tile.disabled = !gameStarted || gameFinished;
        tile.addEventListener("click", () => moveTile(index));
      }
      boardElement.appendChild(tile);
    });
  }

  function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return String(minutes).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function updateTimer() {
    timerElement.textContent = formatTime(seconds);
  }

  function startTimer() {
    clearInterval(timerId);
    timerId = setInterval(() => {
      seconds++;
      updateTimer();
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerId);
    timerId = null;
  }

  function getNeighbors(emptyIndex) {
    const neighbors = [];
    const row = Math.floor(emptyIndex / 4);
    const col = emptyIndex % 4;

    if (row > 0) neighbors.push(emptyIndex - 4); // Ô phía trên
    if (row < 2) neighbors.push(emptyIndex + 4); // Ô phía dưới
    if (col > 0) neighbors.push(emptyIndex - 1); // Ô bên trái
    if (col < 3) neighbors.push(emptyIndex + 1); // Ô bên phải

    return neighbors;
  }

  function swapTiles(indexA, indexB) {
    [board[indexA], board[indexB]] = [board[indexB], board[indexA]];
  }

  function moveTile(tileIndex) {
    if (!gameStarted || gameFinished) return;

    const emptyIndex = board.indexOf(0);
    // Chỉ di chuyển ô nằm cạnh ô trống.
    if (!getNeighbors(emptyIndex).includes(tileIndex)) return;

    swapTiles(tileIndex, emptyIndex);
    moves++;
    renderBoard();
    checkWin();
  }

  function moveByKey(key) {
    if (!gameStarted || gameFinished) return;

    const emptyIndex = board.indexOf(0);
    const row = Math.floor(emptyIndex / 4);
    const col = emptyIndex % 4;
    let targetIndex = -1;

    // Di chuyển ô số vào vị trí ô trống.
    if (key === "ArrowUp" || key.toLowerCase() === "w") {
      if (row > 0) targetIndex = emptyIndex - 4;
    } else if (key === "ArrowDown" || key.toLowerCase() === "s") {
      if (row < 2) targetIndex = emptyIndex + 4;
    } else if (key === "ArrowLeft" || key.toLowerCase() === "a") {
      if (col > 0) targetIndex = emptyIndex - 1;
    } else if (key === "ArrowRight" || key.toLowerCase() === "d") {
      if (col < 3) targetIndex = emptyIndex + 1;
    }

    if (targetIndex !== -1) moveTile(targetIndex);
  }

  function shuffleBoard() {
    // Trộn bằng 100 bước di chuyển hợp lệ để luôn có lời giải.
    let previousEmpty = -1;
    for (let i = 0; i < 100; i++) {
      const emptyIndex = board.indexOf(0);
      let choices = getNeighbors(emptyIndex).filter(index => index !== previousEmpty);

      if (choices.length === 0) choices = getNeighbors(emptyIndex);
      const chosenIndex = choices[Math.floor(Math.random() * choices.length)];

      swapTiles(chosenIndex, emptyIndex);
      previousEmpty = emptyIndex;
    }

    // Tránh trường hợp ngẫu nhiên đưa bảng về trạng thái đã hoàn thành.
    if (isSolved()) shuffleBoard();
  }

  function isSolved() {
    return board.every((number, index) => number === solvedBoard[index]);
  }

  function checkWin() {
    if (!isSolved()) return;

    gameFinished = true;
    gameStarted = false;
    stopTimer();
    renderBoard();
    startBtn.textContent = "Chơi lại";
    messageElement.textContent = "🎉 YOU WIN!";
    messageElement.className = "text-center font-bold mt-4 min-h-6 text-green-600";

    gameNumber++;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td class="p-2 border border-gray-300">${gameNumber}</td>
      <td class="p-2 border border-gray-300">${moves}</td>
      <td class="p-2 border border-gray-300">${formatTime(seconds)}</td>
    `;
    if (historyElement.querySelector("td[colspan='3']")) {
      historyElement.innerHTML = "";
    }
    historyElement.appendChild(row);
  }

  function startGame() {
    stopTimer();
    board = [...solvedBoard];
    shuffleBoard();

    moves = 0;
    seconds = 0;
    gameStarted = true;
    gameFinished = false;
    updateTimer();
    messageElement.textContent = "";
    startBtn.textContent = "Kết thúc";
    renderBoard();
    startTimer();
  }

  function endGame() {
    stopTimer();
    gameStarted = false;
    gameFinished = true;
    startBtn.textContent = "Bắt đầu";
    messageElement.textContent = "Lượt chơi đã kết thúc. Nhấn Bắt đầu để chơi lại.";
    messageElement.className = "text-center font-bold mt-4 min-h-6 text-gray-600";
    renderBoard();
  }

  startBtn.addEventListener("click", () => {
    if (gameStarted) {
      endGame();
    } else {
      startGame();
    }
  });

  document.addEventListener("keydown", event => {
    const allowedKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"];
    if (allowedKeys.includes(event.key) || allowedKeys.includes(event.key.toLowerCase())) {
      event.preventDefault();
      moveByKey(event.key);
    }
  });

  renderBoard();