let questions = [];
let currentQuestion = 0;
let score = 0;
let time = 30;
let timerInterval = null;

const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("next-btn");
const timerEl = document.getElementById("timer");
const progressBar = document.getElementById("progress-bar");

const selectedSubject = localStorage.getItem("selectedSubject");
const userName = localStorage.getItem("userName");

// Map subjects to Open Trivia DB categories
const subjectCategory = {
    "Math": 19,      // Science: Mathematics
    "Science": 17,   // Science & Nature
    "History": 23    // History
};

// Set greeting
document.getElementById("userGreeting").innerText =
    `Hello, ${userName}! Good luck with your ${selectedSubject} quiz.`;

// Fetch 10 questions from Open Trivia DB
fetch(`https://opentdb.com/api.php?amount=10&category=${subjectCategory[selectedSubject]}&type=multiple`)
    .then(res => res.json())
    .then(data => {
        questions = data.results.map(q => {
            const options = [...q.incorrect_answers, q.correct_answer];
            // Shuffle options
            options.sort(() => Math.random() - 0.5);
            return {
                question: decodeHTML(q.question),
                options: options.map(opt => decodeHTML(opt)),
                answer: decodeHTML(q.correct_answer)
            };
        });
        loadQuestion();
    });

// Decode HTML entities from API
function decodeHTML(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

function loadQuestion() {
    clearInterval(timerInterval);
    time = 30;
    timerEl.innerText = `Time: ${time}`;
    timerInterval = setInterval(updateTimer, 1000);

    const q = questions[currentQuestion];
    questionEl.innerHTML = q.question;
    optionsEl.innerHTML = "";

    q.options.forEach(option => {
        const li = document.createElement("li");
        li.innerHTML = option;
        li.onclick = () => selectAnswer(li, option);
        optionsEl.appendChild(li);
    });

    updateProgressBar();
}

function updateTimer() {
    time--;
    timerEl.innerText = `Time: ${time}`;
    if(time <= 0) nextQuestion();
}

function selectAnswer(li, selected) {
    const correct = questions[currentQuestion].answer;

    Array.from(optionsEl.children).forEach(option => {
        option.onclick = null;
        if(option.innerText === correct) option.classList.add("correct");
        else if(option.innerText === selected) option.classList.add("wrong");
    });

    if(selected === correct) score++;
    clearInterval(timerInterval);
}

function nextQuestion() {
    currentQuestion++;
    if(currentQuestion < questions.length) loadQuestion();
    else showResult();
}

function showResult() {
    // Hide quiz
    document.getElementById("quizContainer").style.display = "none";

    // Show results
    const resultContainer = document.getElementById("resultContainer");
    resultContainer.style.display = "flex";

    document.getElementById("resultUserName").innerText = `Hello, ${userName}!`;
    document.getElementById("resultSubject").innerText = `Subject: ${selectedSubject}`;
    document.getElementById("resultScore").innerText = `Your Score: ${score} / ${questions.length}`;
}

function restartQuiz() {
    window.location.href = "index.html";
}

function updateProgressBar() {
    const percent = (currentQuestion / questions.length) * 100;
    progressBar.style.width = `${percent}%`;
}

nextBtn.addEventListener("click", nextQuestion);
