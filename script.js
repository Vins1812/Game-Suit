// script.js — Stylish RPS with points + localStorage

const CHOICES = ['rock','scissors','paper'];
const EMOJI = { rock: '✊', scissors: '✌️', paper: '✋' };

const playerScoreEl = document.getElementById('playerScore');
const computerScoreEl = document.getElementById('computerScore');
const roundResultEl = document.getElementById('roundResult');
const choicesEls = document.querySelectorAll('.choice');
const historyList = document.getElementById('historyList');
const targetSelect = document.getElementById('targetSelect');
const resetBtn = document.getElementById('resetBtn');
const nextRoundBtn = document.getElementById('nextRoundBtn');

let playerScore = 0;
let computerScore = 0;
let history = []; // store last results
let target = parseInt(targetSelect.value, 10);

// read saved scoreboard
try {
  const saved = JSON.parse(localStorage.getItem('rps_score_v1'));
  if (saved) {
    playerScore = saved.player || 0;
    computerScore = saved.computer || 0;
    history = saved.history || [];
    target = saved.target || target;
    targetSelect.value = target;
  }
} catch(e){ /* ignore */ }

updateUI();

function saveState(){
  localStorage.setItem('rps_score_v1', JSON.stringify({
    player: playerScore,
    computer: computerScore,
    history,
    target
  }));
}

function cpuPick(){
  const i = Math.floor(Math.random()*CHOICES.length);
  return CHOICES[i];
}

// win rules: rock > scissors, scissors > paper, paper > rock
function decide(player, cpu){
  if (player === cpu) return 'draw';
  if (player === 'rock' && cpu === 'scissors') return 'win';
  if (player === 'scissors' && cpu === 'paper') return 'win';
  if (player === 'paper' && cpu === 'rock') return 'win';
  return 'lose';
}

function addHistory(entry){
  history.unshift(entry);
  if (history.length > 5) history.pop();
}

function updateUI(){
  playerScoreEl.textContent = playerScore;
  computerScoreEl.textContent = computerScore;
  roundResultEl.textContent = 'Siap?';
  renderHistory();
  saveState();
}

function renderHistory(){
  historyList.innerHTML = '';
  history.forEach(h => {
    const li = document.createElement('li');
    li.textContent = `${EMOJI[h.player]} vs ${EMOJI[h.cpu]} — ${h.outcome.toUpperCase()}`;
    historyList.appendChild(li);
  });
}

function showRoundResult(text, type){
  roundResultEl.textContent = text;
  // color briefly
  roundResultEl.style.color = type === 'win' ? '#10b981' : type === 'lose' ? '#ef4444' : '#94a3b8';
  setTimeout(()=>{ roundResultEl.style.color = ''; }, 900);
}

// animate choice elements
function flashChoice(el, className = 'win'){
  el.classList.add(className);
  setTimeout(()=> el.classList.remove(className), 700);
}

// handle a play
function play(playerChoice, btnEl){
  // disable buttons briefly
  choicesEls.forEach(b => b.disabled = true);

  const cpuChoice = cpuPick();
  const outcome = decide(playerChoice, cpuChoice);

  if (outcome === 'win') { playerScore += 1; flashChoice(btnEl, 'win'); }
  else if (outcome === 'lose') { computerScore += 1; flashChoice(btnEl, 'lose'); }
  else { flashChoice(btnEl, 'draw'); }

  const text = `Kamu ${outcome === 'win' ? 'Menang' : outcome === 'lose' ? 'Kalah' : 'Seri'} — Kamu ${EMOJI[playerChoice]} · CPU ${EMOJI[cpuChoice]}`;
  showRoundResult(text, outcome);

  addHistory({ player: playerChoice, cpu: cpuChoice, outcome });
  updateUI();

  // re-enable after a beat
  setTimeout(()=> {
    choicesEls.forEach(b => b.disabled = false);
    // check for match winner
    if (playerScore >= target || computerScore >= target) {
      const finalText = playerScore > computerScore ? 'KAMU MENANG MATCH!' : 'KOMPUTER MENANG MATCH!';
      showRoundResult(finalText, playerScore > computerScore ? 'win' : 'lose');
      // lock choices until user presses Next Round or Reset
      choicesEls.forEach(b => b.disabled = true);
    }
  }, 600);
}

// wire choice buttons
choicesEls.forEach(btn => {
  btn.addEventListener('click', () => {
    const c = btn.getAttribute('data-choice');
    play(c, btn);
  });
});

// reset
resetBtn.addEventListener('click', () => {
  if (!confirm('Reset skor dan riwayat?')) return;
  playerScore = 0;
  computerScore = 0;
  history = [];
  updateUI();
  choicesEls.forEach(b => b.disabled = false);
});

// Next round (clear current match, keep scores if desired — here we reset scores for a fresh match)
nextRoundBtn.addEventListener('click', () => {
  playerScore = 0;
  computerScore = 0;
  history = [];
  updateUI();
  choicesEls.forEach(b => b.disabled = false);
});

// target change
targetSelect.addEventListener('change', (e) => {
  target = parseInt(e.target.value, 10);
  saveState();
});
