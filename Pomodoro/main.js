// ==========================================
// 1. CONFIG
// ==========================================

const FOCUS_TIME = 25 * 60;
const SHORT_BREAK_TIME = 5 * 60;
const LONG_BREAK_TIME = 15 * 60;

const COLOR_BLUE = "var(--google-blue)";
const COLOR_GREEN = "var(--google-green)";
const COLOR_YELLOW = "var(--google-yellow)";

let timeLeft = FOCUS_TIME;
let isRunning = false;
let currentMode = "focus";
let timerInterval = null;

// ==========================================
// 2. DOM ELEMENTS
// ==========================================

const timerDisplay = document.getElementById("timer-display");
const timerLabel = document.getElementById("timer-label");
const ringProgress = document.getElementById("ring-progress");

const startBtn = document.getElementById("toggle-btn");
const resetBtn = document.getElementById("reset-btn");
const toggleIcon = document.getElementById("toggle-icon");

const focusBtn = document.getElementById("focus-btn");
const shortBreakBtn = document.getElementById("short-break-btn");
const longBreakBtn = document.getElementById("long-break-btn");

const taskList = document.getElementById("task-list");
const taskInput = document.getElementById("new-task-title");
const addTaskBtn = document.getElementById("add-task-btn");
const taskCountNum = document.getElementById("task-count-num");

// ==========================================
// 3. TIMER RING SETUP (FIX #1)
// ==========================================

const radius = 135;
const circumference = 2 * Math.PI * radius;

ringProgress.style.strokeDasharray = `${circumference}`;
ringProgress.style.strokeDashoffset = `${circumference}`;

// ==========================================
// 4. TIMER FUNCTIONS
// ==========================================

function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  timerDisplay.textContent =
    minutes.toString().padStart(2, "0") +
    ":" +
    seconds.toString().padStart(2, "0");

  let totalTime = FOCUS_TIME;
  if (currentMode === "short-break") totalTime = SHORT_BREAK_TIME;
  if (currentMode === "long-break") totalTime = LONG_BREAK_TIME;

  const progress = timeLeft / totalTime;

  // FIXED CIRCLE PROGRESS
  ringProgress.style.strokeDashoffset =
    circumference - progress * circumference;
}

function startTimer() {
  if (isRunning) {
    clearInterval(timerInterval);
    isRunning = false;
    toggleIcon.textContent = "play_arrow";
    timerLabel.textContent = "Paused";
    return;
  }

  isRunning = true;
  toggleIcon.textContent = "pause";

  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      isRunning = false;
      toggleIcon.textContent = "play_arrow";
      alert("Time is up!");
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(timerInterval);
  isRunning = false;
  toggleIcon.textContent = "play_arrow";

  if (currentMode === "focus") timeLeft = FOCUS_TIME;
  if (currentMode === "short-break") timeLeft = SHORT_BREAK_TIME;
  if (currentMode === "long-break") timeLeft = LONG_BREAK_TIME;

  updateTimerDisplay();
}

function setMode(mode) {
  currentMode = mode;

  focusBtn.classList.remove("active");
  shortBreakBtn.classList.remove("active");
  longBreakBtn.classList.remove("active");

  const root = document.documentElement;

  if (mode === "focus") {
    timeLeft = FOCUS_TIME;
    focusBtn.classList.add("active");
    root.style.setProperty("--theme-primary", COLOR_BLUE);
    timerLabel.textContent = "Ready to focus?";
  } else if (mode === "short-break") {
    timeLeft = SHORT_BREAK_TIME;
    shortBreakBtn.classList.add("active");
    root.style.setProperty("--theme-primary", COLOR_GREEN);
    timerLabel.textContent = "Short break time";
  } else {
    timeLeft = LONG_BREAK_TIME;
    longBreakBtn.classList.add("active");
    root.style.setProperty("--theme-primary", COLOR_YELLOW);
    timerLabel.textContent = "Long break time";
  }

  clearInterval(timerInterval);
  isRunning = false;
  toggleIcon.textContent = "play_arrow";

  updateTimerDisplay();
}

// ==========================================
// 5. TASK SYSTEM (FIX #2 & #3)
// ==========================================

function addTask() {
  const taskText = taskInput.value.trim();
  if (taskText === "") return;

  const emptyState = document.querySelector(".empty-state");
  if (emptyState) emptyState.remove();

  const li = document.createElement("li");
  li.classList.add("task-item");

  li.innerHTML = `
    <div class="task-content">
      <div class="task-title">${taskText}</div>
    </div>

    <button class="btn-delete">
      <span class="material-symbols-rounded">check</span>
    </button>
  `;

  li.querySelector(".btn-delete").addEventListener("click", () => {
    deleteTask(li);
  });

  taskList.appendChild(li);
  taskInput.value = "";

  updateTaskCount();
}

function deleteTask(taskElement) {
  taskElement.remove();

  if (taskList.children.length === 0) {
    taskList.innerHTML = `<li class="empty-state">No active tasks</li>`;
  }

  updateTaskCount();
}

function updateTaskCount() {
  const tasks = document.querySelectorAll(".task-item");
  taskCountNum.textContent = tasks.length;
}

// ==========================================
// 6. EVENTS
// ==========================================

startBtn.addEventListener("click", startTimer);
resetBtn.addEventListener("click", resetTimer);

focusBtn.addEventListener("click", () => setMode("focus"));
shortBreakBtn.addEventListener("click", () => setMode("short-break"));
longBreakBtn.addEventListener("click", () => setMode("long-break"));

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTask();
});

// ==========================================
// 7. INIT
// ==========================================

updateTimerDisplay();