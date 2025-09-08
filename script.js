// ================= Quiz Data (with tips) =================
const quizData = [
  { topic: "Phishing", question: "Which of these is a common sign of a phishing email?", choices: ["Poor grammar", "Personalized greeting", "Professional design", "Company logo"], answer: 0, tip: "Phishing emails often contain poor grammar or spelling mistakes." },
  { topic: "Phishing", question: "What should you do if you suspect a phishing email?", choices: ["Click the link to check", "Delete it", "Forward to friends", "Reply to sender"], answer: 1, tip: "Never click links—delete or report the email instead." },
  { topic: "Phishing", question: "Phishing emails often ask you to provide?", choices: ["Weather updates", "Personal information", "Jokes", "Feedback"], answer: 1, tip: "Phishing scams try to steal your login details or financial info." },
  { topic: "Phishing", question: "What’s a red flag in email links?", choices: ["Unusual URL", "HTTPS in address", "Shortened links", "Official company domain"], answer: 0, tip: "Hover over links to check if the URL is suspicious." },
  { topic: "Phishing", question: "Best practice when unsure about an email?", choices: ["Click links quickly", "Verify with the source", "Ignore and delete", "Forward to IT"], answer: 1, tip: "Always confirm suspicious emails directly with the company." },

  { topic: "Password Safety", question: "Which password is strongest?", choices: ["123456", "Password!", "Myp@ssW0rd!2024", "qwerty"], answer: 2, tip: "Strong passwords mix upper/lowercase, numbers, and symbols." },
  { topic: "Password Safety", question: "How often should you change passwords?", choices: ["Never", "Every few years", "Regularly", "When told by IT"], answer: 2, tip: "Regular password changes reduce the risk of compromise." },
  { topic: "Password Safety", question: "Which is most secure?", choices: ["Birthdate", "Pet’s name", "Random phrase", "Phone number"], answer: 2, tip: "Random phrases are much harder to guess." },
  { topic: "Password Safety", question: "Where should you store passwords?", choices: ["Sticky notes", "Email drafts", "Password manager", "Text file"], answer: 2, tip: "Password managers store your credentials securely." },
  { topic: "Password Safety", question: "Why avoid reusing passwords?", choices: ["Annoying", "Security risk", "Takes time", "Hard to remember"], answer: 1, tip: "If one site is breached, reused passwords put all accounts at risk." },

  { topic: "USB Baiting", question: "What risk is in using unknown USBs?", choices: ["Free storage", "Malware infection", "Extra speed", "Nothing"], answer: 1, tip: "Unknown USBs can install malware automatically." },
  { topic: "USB Baiting", question: "What should you do with found USBs?", choices: ["Plug and check", "Throw away", "Give to IT", "Ignore"], answer: 2, tip: "Never plug them in—hand them to IT for safe handling." },
  { topic: "USB Baiting", question: "What is USB baiting?", choices: ["Trick with infected USBs", "USB speed test", "Charging station", "Backups"], answer: 0, tip: "Attackers leave infected USBs hoping someone plugs them in." },
  { topic: "USB Baiting", question: "Safe way to charge phone?", choices: ["Public USB ports", "Random charger", "Own charger", "Any outlet"], answer: 2, tip: "Always use your own trusted charger." },
  { topic: "USB Baiting", question: "How to protect from USB malware?", choices: ["Antivirus", "Use public USB", "Ignore updates", "Use unknown devices"], answer: 0, tip: "Keep antivirus up-to-date to detect USB malware." },

  { topic: "Software Updates", question: "Why update software?", choices: ["Fix bugs/security holes", "For fun", "Waste time", "No reason"], answer: 0, tip: "Updates patch vulnerabilities hackers exploit." },
  { topic: "Software Updates", question: "Ignoring updates leads to?", choices: ["Faster device", "Vulnerabilities", "Better design", "Nothing"], answer: 1, tip: "Outdated systems are easy targets for cyberattacks." },
  { topic: "Software Updates", question: "What is a patch?", choices: ["Security fix", "Wallpaper", "Hardware add-on", "USB"], answer: 0, tip: "A patch is a small update to fix security or performance issues." },
  { topic: "Software Updates", question: "Why enable auto-updates?", choices: ["Convenience/security", "Annoying", "Slows device", "Useless"], answer: 0, tip: "Auto-updates ensure you don’t miss critical fixes." },
  { topic: "Software Updates", question: "When install updates?", choices: ["When prompted", "Never", "Once a year", "Only major versions"], answer: 0, tip: "Install updates immediately to stay protected." }
];

// ================= Game State =================
let currentQuestion = 0;
let score = 0;                 // +100 per correct
let streak = 0;                // counts consecutive correct answers
let bonusPoints = 0;           // +200 bonus points every 3 correct answers
let lives = 5;
let timeLeft = 1200;           // 20 minutes (seconds)
let timer;

// ================= Elements =================
const topicEl   = document.getElementById("topic");
const questionEl= document.getElementById("question");
const choicesEl = document.getElementById("choices");
const feedbackEl= document.getElementById("feedback");
const nextBtn   = document.getElementById("next-btn");
const resultEl  = document.getElementById("result");
const progressFill = document.getElementById("progress-fill");

// HUD
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const timerEl = document.getElementById("timer");

// handle duplicate #bonus-points safely (use the first one)
const bonusEl = document.querySelector("#bonus-points");

// ================= Init =================
function initHUD() {
  scoreEl.textContent = `Score: ${score}`;
  livesEl.textContent = `Lives: ${"❤️".repeat(lives)}`;
  timerEl.textContent = "Time left: 20m 0s";
  updateBonusBox();
}

function loadQuestion() {
  const q = quizData[currentQuestion];
  topicEl.textContent = `Topic: ${q.topic}`;
  questionEl.textContent = q.question;
  feedbackEl.innerHTML = "";
  choicesEl.innerHTML = "";
  nextBtn.style.display = "none";        // hide until an answer is chosen

  q.choices.forEach((choice, index) => {
    const btn = document.createElement("button");
    btn.textContent = choice;
    btn.className = "choice-btn";
    btn.onclick = () => selectAnswer(index);
    choicesEl.appendChild(btn);
  });

  progressFill.style.width = `${(currentQuestion / quizData.length) * 100}%`;
}

function selectAnswer(index) {
  const q = quizData[currentQuestion];
  // disable all buttons after selection
  const allBtns = choicesEl.querySelectorAll("button");
  allBtns.forEach(b => b.disabled = true);

  if (index === q.answer) {
    score += 100;
    streak += 1;
    feedbackEl.style.color = "#2ecc71"; 
    feedbackEl.innerHTML = `Correct! +100 points`;

    // Every 3 consecutive correct answers → +200 bonus points (NOT auto-life)
    if (streak % 3 === 0) {
      bonusPoints += 200;
      feedbackEl.innerHTML += `<br> Streak Bonus! +200 bonus points earned.`;
      updateBonusBox();
    }
  } else {
    // wrong answer resets streak, subtract a life
    streak = 0;
    lives -= 1;
    feedbackEl.style.color = "#e74c3c";
    feedbackEl.innerHTML = `Incorrect! The correct answer is: <b>${q.choices[q.answer]}</b><br><small> Tip: ${q.tip}</small>`;
    livesEl.textContent = `Lives: ${"❤️".repeat(lives)}`;
    if (lives <= 0) return gameOver();
  }

  // update HUD and show Next
  scoreEl.textContent = `Score: ${score}`;
  livesEl.textContent = `Lives: ${"❤️".repeat(lives)}`;
  nextBtn.style.display = "inline-block";
}

nextBtn.addEventListener("click", () => {
  currentQuestion++;
  if (currentQuestion < quizData.length) {
    loadQuestion();
  } else {
    finishQuiz();
  }
});

// ================= Bonus / Buy Life =================
function updateBonusBox() {
  if (!bonusEl) return;
  bonusEl.innerHTML = `Bonus Points: ${bonusPoints}`;

  // Only show the Buy Life button if the player can afford it
  if (bonusPoints >= 200) {
    const br = document.createElement("br");
    const buyBtn = document.createElement("button");
    buyBtn.id = "buy-life-btn";
    buyBtn.textContent = "Buy Life (200 pts)";
    buyBtn.onclick = () => {
      if (bonusPoints >= 200) {
        bonusPoints -= 200;
        lives += 1;
        livesEl.textContent = `Lives: ${"❤️".repeat(lives)}`;
        updateBonusBox();
      }
    };
    bonusEl.appendChild(br);
    bonusEl.appendChild(buyBtn);
  }
}

// ================= Timer =================
function startTimer() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (timeLeft <= 0) {
      clearInterval(timer);
      finishQuiz();
      return;
    }
    timeLeft -= 1;
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    timerEl.textContent = `Time left: ${m}m ${s}s`;
  }, 1000);
}

// ================= End States =================
function finishQuiz() {
  clearInterval(timer);
  document.getElementById("quiz").style.display = "none";
  topicEl.style.display = "none";

  const maxPoints = quizData.length * 100;
  let level = "Beginner";
  if (score >= 1500) level = "Cybersecurity Master";
  else if (score >= 1000) level = "Pro";
  else if (score >= 500) level = "Intermediate";

  resultEl.innerHTML = `
    Game Completed!<br>
    Score: ${score} / ${maxPoints} &nbsp;|&nbsp; Bonus Points: ${bonusPoints} &nbsp;|&nbsp; Lives: ${lives}<br>
    Level: ${level}<br><br>
    <button id="restart-btn">Restart Game</button>
    <button id="done-btn">Done</button>
  `;

  document.getElementById("restart-btn").onclick = restartGame;
  document.getElementById("done-btn").onclick = quitGame;
  document.getElementById("restart-btn").style.display = "inline-block"; // ensures visibility
document.getElementById("done-btn").style.display = "inline-block";

}

function gameOver() {
  clearInterval(timer);
  document.getElementById("quiz").style.display = "none";
  topicEl.style.display = "none";
  resultEl.innerHTML = `
     Game Over!<br>
    Final Score: ${score}<br><br>
    <button id="restart-btn">Restart Game</button>
    <button id="done-btn">Done</button>
  `;
  document.getElementById("restart-btn").onclick = restartGame;
  document.getElementById("done-btn").onclick = quitGame;
  document.getElementById("restart-btn").style.display = "inline-block"; // ensures visibility
document.getElementById("done-btn").style.display = "inline-block";

}

// ================= Restart / Done =================
function restartGame() {
  currentQuestion = 0;
  score = 0;
  streak = 0;
  bonusPoints = 0;
  lives = 5;
  timeLeft = 1200;

  resultEl.innerHTML = "";
  document.getElementById("quiz").style.display = "";
  topicEl.style.display = "";

  initHUD();
  loadQuestion();
  startTimer();
}

function quitGame() {
  resultEl.innerHTML = "<div> Thanks for playing!</div>";
}

// ================= Boot =================
initHUD();
loadQuestion();
startTimer();
