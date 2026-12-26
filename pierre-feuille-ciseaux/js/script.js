/* =========================================================
   Pierre–Feuille–Ciseaux — Logique
   ---------------------------------------------------------
   - Le joueur choisit (bouton)
   - L'ordinateur choisit au hasard
   - Résultat (gagné / perdu / égalité) affiché
   - Scores mis à jour
   - Bouton Réinitialiser
   - Bonus : historique des manches
   - Bonus : première à 5 points remporte la partie
   - Bonus : animations CSS (via classes)
   ========================================================= */

'use strict';

/* ---------- Références DOM ---------- */
const playerScoreEl   = document.getElementById('playerScore');
const computerScoreEl = document.getElementById('computerScore');
const playerChoiceEl  = document.getElementById('playerChoice');
const computerChoiceEl= document.getElementById('computerChoice');
const resultMessage   = document.getElementById('resultMessage');
const choiceBtns      = document.querySelectorAll('.choice-btn');
const resetBtn        = document.getElementById('resetBtn');
const historyList     = document.getElementById('historyList');
const historyEmpty    = document.getElementById('historyEmpty');

/* ---------- Constantes du jeu ---------- */
const CHOICES = ['rock', 'paper', 'scissors'];
const EMOJI = {
  rock:     '✊',
  paper:    '✋',
  scissors: '✌️'
};
const LABELS = {
  rock:     'Pierre',
  paper:    'Feuille',
  scissors: 'Ciseaux'
};
const WIN_SCORE = 5;

/* Règles : clé = choix du joueur, valeur = ce qu'il bat */
const BEATS = {
  rock:     'scissors',
  paper:    'rock',
  scissors: 'paper'
};

/* ---------- État ---------- */
let playerScore   = 0;
let computerScore = 0;
let roundNumber   = 0;
let history       = [];
let gameOver      = false;

/* ---------- Fonctions ---------- */
function randomChoice() {
  return CHOICES[Math.floor(Math.random() * CHOICES.length)];
}

function getOutcome(player, computer) {
  if (player === computer) return 'draw';
  return BEATS[player] === computer ? 'win' : 'lose';
}

function updateScores() {
  playerScoreEl.textContent   = playerScore;
  computerScoreEl.textContent = computerScore;
}

function bump(el) {
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

function showChoices(player, computer) {
  playerChoiceEl.textContent  = EMOJI[player];
  computerChoiceEl.textContent = EMOJI[computer];
  playerChoiceEl.classList.remove('played');
  computerChoiceEl.classList.remove('played');
  void playerChoiceEl.offsetWidth;
  playerChoiceEl.classList.add('played');
  computerChoiceEl.classList.add('played');
}

function showResult(outcome) {
  resultMessage.classList.remove('win', 'lose', 'draw');
  if (outcome === 'win') {
    resultMessage.textContent = '🎉 Vous gagnez cette manche !';
    resultMessage.classList.add('win');
  } else if (outcome === 'lose') {
    resultMessage.textContent = '😅 Vous perdez cette manche.';
    resultMessage.classList.add('lose');
  } else {
    resultMessage.textContent = '🤝 Égalité !';
    resultMessage.classList.add('draw');
  }
}

function addHistory(player, computer, outcome) {
  roundNumber += 1;
  history.unshift({ round: roundNumber, player, computer, outcome });
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';
  if (history.length === 0) {
    historyEmpty.hidden = false;
    return;
  }
  historyEmpty.hidden = true;

  history.forEach(entry => {
    const li = document.createElement('li');
    li.className = 'history-item ' + entry.outcome;

    const round = document.createElement('span');
    round.className = 'history-round';
    round.textContent = '#' + entry.round;

    const detail = document.createElement('span');
    detail.className = 'history-detail';
    detail.innerHTML =
      `<span class="em" aria-hidden="true">${EMOJI[entry.player]}</span> ` +
      `<span>vs</span> ` +
      `<span class="em" aria-hidden="true">${EMOJI[entry.computer]}</span>`;

    const outcomeEl = document.createElement('span');
    outcomeEl.className = 'history-outcome';
    outcomeEl.textContent =
      entry.outcome === 'win'  ? 'Gagné' :
      entry.outcome === 'lose' ? 'Perdu' : 'Égalité';

    li.append(round, detail, outcomeEl);
    historyList.appendChild(li);
  });
}

function checkGameOver() {
  if (playerScore >= WIN_SCORE || computerScore >= WIN_SCORE) {
    gameOver = true;
    const playerWon = playerScore > computerScore;
    resultMessage.classList.remove('win', 'lose', 'draw');
    resultMessage.textContent = playerWon
      ? `🏆 Bravo ! Vous remportez la partie (${playerScore} – ${computerScore}).`
      : `💻 L'ordinateur remporte la partie (${computerScore} – ${playerScore}).`;
    resultMessage.classList.add(playerWon ? 'win' : 'lose');
    choiceBtns.forEach(btn => { btn.disabled = true; });
  }
}

function playRound(playerChoice) {
  if (gameOver) return;

  const computerChoice = randomChoice();
  const outcome = getOutcome(playerChoice, computerChoice);

  showChoices(playerChoice, computerChoice);
  showResult(outcome);

  if (outcome === 'win') {
    playerScore += 1;
    bump(playerScoreEl);
  } else if (outcome === 'lose') {
    computerScore += 1;
    bump(computerScoreEl);
  }

  updateScores();
  addHistory(playerChoice, computerChoice, outcome);
  checkGameOver();
}

function resetGame() {
  playerScore   = 0;
  computerScore = 0;
  roundNumber   = 0;
  history       = [];
  gameOver      = false;

  updateScores();
  playerChoiceEl.textContent   = '❔';
  computerChoiceEl.textContent = '❔';
  playerChoiceEl.classList.remove('played');
  computerChoiceEl.classList.remove('played');

  resultMessage.textContent = 'Choisissez votre coup !';
  resultMessage.classList.remove('win', 'lose', 'draw');

  choiceBtns.forEach(btn => { btn.disabled = false; });
  renderHistory();
}

/* ---------- Événements ---------- */
choiceBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    playRound(btn.dataset.choice);
  });
});

resetBtn.addEventListener('click', resetGame);

/* ---------- Initialisation ---------- */
renderHistory();