const startBtn = document.getElementById("startBtn");
const quizBox = document.getElementById("quizBox");
const question = document.getElementById("question");
const options = document.getElementById("options");
const nextBtn = document.getElementById("nextBtn");
const container = document.querySelector(".container");

// Naye Elements ke Variables
let categorySelect;
let languageSelect;
let timerText;

let filteredQuestions = [];
let currentQuestion = 0;
let score = 0;
let selectedAnswer = false;

// Timer ke Variables
let timeLeft = 15; // Har sawal ke liye 15 seconds
let timerInterval;

// Setup Language & Category Dropdowns + Timer Display
function setupQuizControls() {
    const controlDiv = document.createElement("div");
    controlDiv.id = "controlBox";
    controlDiv.style.marginBottom = "20px";
    controlDiv.style.display = "flex";
    controlDiv.style.gap = "15px";
    controlDiv.style.justifyContent = "center";

    // 1. Language Dropdown
    languageSelect = document.createElement("select");
    languageSelect.id = "languageSelect";
    languageSelect.style.padding = "10px";
    languageSelect.style.fontSize = "16px";
    languageSelect.innerHTML = `
        <option value="ur">Roman Urdu</option>
        <option value="en">English</option>
    `;

    // 2. Category Dropdown
    const categories = [...new Set(questions.map(q => q.category))];
    categorySelect = document.createElement("select");
    categorySelect.id = "categorySelect";
    categorySelect.style.padding = "10px";
    categorySelect.style.fontSize = "16px";
    
    let catOptions = `<option value="All">All Categories</option>`;
    categories.forEach(cat => { if(cat) catOptions += `<option value="${cat}">${cat}</option>`; });
    categorySelect.innerHTML = catOptions;

    controlDiv.appendChild(languageSelect);
    controlDiv.appendChild(categorySelect);
    container.insertBefore(controlDiv, startBtn);

    // 3. Timer Text (Quiz box ke upar hidden clock)
    timerText = document.createElement("div");
    timerText.id = "timerText";
    timerText.style.fontSize = "20px";
    timerText.style.fontWeight = "bold";
    timerText.style.color = "red";
    timerText.style.marginBottom = "15px";
    timerText.style.textAlign = "center";
    timerText.innerText = "Time Left: 15s";
    quizBox.insertBefore(timerText, question);
}

setupQuizControls();

startBtn.addEventListener("click", startQuiz);

function startQuiz() {
    const selectedCategory = categorySelect.value;

    if (selectedCategory === "All") {
        filteredQuestions = questions;
    } else {
        filteredQuestions = questions.filter(q => q.category === selectedCategory);
    }

    if (filteredQuestions.length > 0) {
        startBtn.style.display = "none";
        document.getElementById("controlBox").style.display = "none"; 
        quizBox.style.display = "block";
        currentQuestion = 0;
        score = 0;
        showQuestion();
    } else {
        alert("No questions found!");
    }
}

function showQuestion() {
    selectedAnswer = false;
    nextBtn.disabled = true;
    
    // Timer Reset aur Start karna
    timeLeft = 15;
    timerText.innerText = `Time Left: ${timeLeft}s`;
    clearInterval(timerInterval);
    startTimer();

    const q = filteredQuestions[currentQuestion];
    const lang = languageSelect.value; // 'en' ya 'ur'

    // Language ke mutabiq sawal dikhana
    const currentQuestionText = lang === "en" ? q.question_en : q.question_ur;
    const currentOptions = lang === "en" ? q.options_en : q.options_ur;

    question.innerHTML = `Question ${currentQuestion + 1} of ${filteredQuestions.length}<br><br>${currentQuestionText}`;
    options.innerHTML = "";

    currentOptions.forEach((option, index) => {
        const btn = document.createElement("button");
        btn.innerHTML = option;
        btn.className = "optionBtn";
        btn.onclick = () => checkAnswer(index, btn);
        options.appendChild(btn);
    });
}

function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        timerText.innerText = `Time Left: ${timeLeft}s`;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timeOutLoss(); // Agar time khatam ho jaye
        }
    }, 1000);
}

function timeOutLoss() {
    selectedAnswer = true;
    nextBtn.disabled = false;
    
    const correct = filteredQuestions[currentQuestion].answer;
    const buttons = document.querySelectorAll(".optionBtn");

    buttons.forEach(button => button.disabled = true);
    buttons[correct].style.background = "green";
    buttons[correct].style.color = "white";
    
    timerText.innerText = "Time Up! ⏰";
}

function checkAnswer(index, btn) {
    if (selectedAnswer) return;
    selectedAnswer = true;
    clearInterval(timerInterval); // Jawab dete hi timer rok do
    nextBtn.disabled = false;

    const correct = filteredQuestions[currentQuestion].answer;
    const buttons = document.querySelectorAll(".optionBtn");

    buttons.forEach(button => button.disabled = true);

    if (index === correct) {
        btn.style.background = "green";
        btn.style.color = "white";
        score++;
    } else {
        btn.style.background = "red";
        btn.style.color = "white";
        buttons[correct].style.background = "green";
        buttons[correct].style.color = "white";
    }
}

nextBtn.addEventListener("click", () => {
    if (!selectedAnswer && nextBtn.innerHTML !== "Restart Quiz") {
        alert("Please select an answer!");
        return;
    }

    if (nextBtn.innerHTML === "Restart Quiz") {
        nextBtn.innerHTML = "Next";
        document.getElementById("controlBox").style.display = "flex"; 
        startBtn.style.display = "inline-block";
        quizBox.style.display = "none";
        return;
    }

    currentQuestion++;

    if (currentQuestion < filteredQuestions.length) {
        showQuestion();
    } else {
        clearInterval(timerInterval);
        showResult();
    }
});

function showResult() {
    timerText.innerText = "";
    question.innerHTML = "🎉 Quiz Finished!";
    options.innerHTML = `<h2>Your Score: ${score} / ${filteredQuestions.length}</h2>`;
    nextBtn.innerHTML = "Restart Quiz";
    nextBtn.disabled = false;
}