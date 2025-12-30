const board = document.querySelector('.board');
const startButton = document.querySelector('.btn-start');
const modal = document.querySelector(".modal");

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const timeEl = document.getElementById("Time");

const blockHeight = 50;
const blockWidth = 50;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let intervalID = null;
let timerID = null;
let time = 0;
let score = 0;

let highScore = localStorage.getItem("highScore") || 0;
highScoreEl.innerText = highScore;

let food, snake, direction;

// Create grid
const blocks = {};
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement('div');
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

// ---------- GAME FUNCTIONS ----------

function startGame() {
  clearInterval(intervalID);
  clearInterval(timerID);

  time = 0;
  score = 0;
  direction = "down";
  scoreEl.innerText = 0;
  timeEl.innerText = "00 : 00";

  snake = [{ x: 1, y: 3 }];
  food = randomFood();

  clearBoard();

  intervalID = setInterval(render, 250);
  timerID = setInterval(updateTime, 1000);
}

function restartGame() {
  modal.style.display = "flex";
}

function randomFood() {
  return {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols)
  };
}

function clearBoard() {
  Object.values(blocks).forEach(block => {
    block.classList.remove("fill", "food");
  });
}

function updateTime() {
  time++;
  let minutes = String(Math.floor(time / 60)).padStart(2, '0');
  let seconds = String(time % 60).padStart(2, '0');
  timeEl.innerText = `${minutes} : ${seconds}`;
}

function updateScore() {
  score += 10;
  scoreEl.innerText = score;

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("highScore", highScore);
    highScoreEl.innerText = highScore;
  }
}

// ---------- GAME LOOP ----------

function render() {
  let head;

  blocks[`${food.x}-${food.y}`].classList.add("food");

  if (direction === "left") head = { x: snake[0].x, y: snake[0].y - 1 };
  if (direction === "right") head = { x: snake[0].x, y: snake[0].y + 1 };
  if (direction === "up") head = { x: snake[0].x - 1, y: snake[0].y };
  if (direction === "down") head = { x: snake[0].x + 1, y: snake[0].y };

  // GAME OVER
  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    clearInterval(intervalID);
    clearInterval(timerID);
    restartGame();
    return;
  }

  // EAT FOOD
  if (head.x === food.x && head.y === food.y) {
    blocks[`${food.x}-${food.y}`].classList.remove("food");
    food = randomFood();
    updateScore();
  } else {
    const tail = snake.pop();
    blocks[`${tail.x}-${tail.y}`].classList.remove("fill");
  }

  snake.unshift(head);

  snake.forEach(segment => {
    blocks[`${segment.x}-${segment.y}`].classList.add("fill");
  });
}

// ---------- CONTROLS ----------

startButton.addEventListener("click", () => {
  modal.style.display = "none";
  startGame();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" && direction !== "down") direction = "up";
  if (event.key === "ArrowRight" && direction !== "left") direction = "right";
  if (event.key === "ArrowDown" && direction !== "up") direction = "down";
  if (event.key === "ArrowLeft" && direction !== "right") direction = "left";
});
