import { createSession, nextCard } from "./game.js";
import { cards } from "./words.js";
import { createWordTimer } from "./timer.js";

const setup = document.querySelector("#setup");
const game = document.querySelector("#game");
const startButton = document.querySelector("#start");
const nextButton = document.querySelector("#next");
const restartButton = document.querySelector("#restart");
const warning = document.querySelector("#warning");
const word = document.querySelector("#word");
const levelBadge = document.querySelector("#level-badge");
const forbiddenList = document.querySelector("#forbidden-list");
const timedMode = document.querySelector("#timed-mode");
const sessionStatus = document.querySelector("#session-status");
const sessionHint = document.querySelector("#session-hint");
const timeUp = document.querySelector("#time-up");

let session;
let isTimed = false;

const wordTimer = createWordTimer({
  onTick(seconds) {
    sessionStatus.textContent = `${seconds}s remaining`;
  },
  onExpire() {
    timeUp.hidden = false;
    nextButton.disabled = true;
  },
  onAdvance() {
    timeUp.hidden = true;
    nextButton.disabled = false;
    showNextCard();
  },
});

function selectedLevels() {
  return [...document.querySelectorAll('input[name="difficulty"]:checked')].map(
    (input) => input.value,
  );
}

function renderCard() {
  const card = session.current;
  word.textContent = card.word;
  levelBadge.textContent = card.level;
  levelBadge.dataset.level = card.level;
  forbiddenList.replaceChildren(
    ...card.forbidden.map((item) => {
      const element = document.createElement("li");
      element.textContent = item;
      return element;
    }),
  );

  document.querySelector(".game-card").animate(
    [
      { opacity: 0, transform: "translateY(12px) scale(.985)" },
      { opacity: 1, transform: "translateY(0) scale(1)" },
    ],
    { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" },
  );
}

function showNextCard() {
  timeUp.hidden = true;
  nextButton.disabled = false;
  session = nextCard(session);
  renderCard();
  if (isTimed) wordTimer.start();
}

startButton.addEventListener("click", () => {
  const levels = selectedLevels();
  if (levels.length === 0) {
    warning.hidden = false;
    return;
  }

  warning.hidden = true;
  isTimed = timedMode.checked;
  sessionHint.textContent = isTimed
    ? "60 seconds per word. No score."
    : "No timer. No score. Take your time.";
  session = createSession(cards, levels);
  showNextCard();
  setup.hidden = true;
  game.hidden = false;
  nextButton.focus();
});

nextButton.addEventListener("click", showNextCard);

restartButton.addEventListener("click", () => {
  wordTimer.stop();
  timeUp.hidden = true;
  sessionStatus.textContent = "Session active";
  game.hidden = true;
  setup.hidden = false;
  startButton.focus();
});
