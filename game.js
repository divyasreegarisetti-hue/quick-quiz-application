const question = document.getElementById("question");
const choices = Array.from(document.getElementsByClassName("choice-text"));
const progressText = document.getElementById("progressText");
const scoreText = document.getElementById("score");
const progressBarFull = document.getElementById("progressBarFull");
const loader = document.getElementById("loader");
const game = document.getElementById("game");

let currentQuestion = {};
let acceptingAnswers = false;
let score = 0;
let questionCounter = 0;
let availableQuestions = [];
let questions = [];

const correct_bonus = 10;
let max_questions = 5;

const decodeHTML = (html) => {
    const textArea = document.createElement("textarea");
    textArea.innerHTML = html;
    return textArea.value;
};

const isValidQuestions = (items) => Array.isArray(items) && items.length > 0 && items.every(item =>
    item &&
    typeof item.question === "string" && item.question.trim().length > 0 &&
    [1, 2, 3, 4].every(number =>
        typeof item[`choice${number}`] === "string" && item[`choice${number}`].trim().length > 0
    ) &&
    Number.isInteger(item.answer) && item.answer >= 1 && item.answer <= 4
);

function startGame() {
    questionCounter = 0;
    score = 0;
    scoreText.innerText = score;
    max_questions = Math.min(5, questions.length);
    availableQuestions = [...questions];
    game.classList.remove("hidden");
    loader.classList.add("hidden");
    getNewQuestion();
}

function getNewQuestion() {
    if (availableQuestions.length === 0 || questionCounter >= max_questions) {
        try {
            localStorage.setItem("mostRecentScore", score);
        } catch (err) {
            console.error("Could not save the most recent score.", err);
        }
        window.location.assign("end.html");
        return;
    }

    questionCounter++;
    progressText.innerText = `Question ${questionCounter}/${max_questions}`;
    progressBarFull.style.width = `${(questionCounter / max_questions) * 100}%`;

    const questionIndex = Math.floor(Math.random() * availableQuestions.length);
    currentQuestion = availableQuestions[questionIndex];
    question.innerText = currentQuestion.question;
    choices.forEach(choice => {
        choice.innerText = currentQuestion[`choice${choice.dataset.number}`];
    });
    availableQuestions.splice(questionIndex, 1);
    acceptingAnswers = true;
}

function incrementScore(amount) {
    score += amount;
    scoreText.innerText = score;
}

function loadLocalQuestions() {
    return fetch("questions.json")
        .then(response => {
            if (!response.ok) {
                throw new Error(`Could not load local questions (HTTP ${response.status})`);
            }
            return response.json();
        })
        .then(localQuestions => {
            if (!isValidQuestions(localQuestions)) {
                throw new Error("Local questions must be a non-empty list with four choices and an answer from 1 to 4 for each question.");
            }
            questions = localQuestions;
            startGame();
        });
}

fetch("https://opentdb.com/api.php?amount=10&category=9&difficulty=easy&type=multiple")
    .then(response => {
        if (!response.ok) {
            throw new Error(`Trivia API request failed (HTTP ${response.status})`);
        }
        return response.json();
    })
    .then(data => {
        if (!data || !Array.isArray(data.results) || data.results.length === 0) {
            throw new Error("Trivia API returned no questions");
        }
        questions = data.results.map(item => {
            if (!item || typeof item.question !== "string" || !Array.isArray(item.incorrect_answers) ||
                item.incorrect_answers.length !== 3 || typeof item.correct_answer !== "string") {
                throw new Error("Trivia API returned an invalid question");
            }
            const formattedQuestion = { question: decodeHTML(item.question) };
            const answerChoices = [...item.incorrect_answers];
            formattedQuestion.answer = Math.floor(Math.random() * 4) + 1;
            answerChoices.splice(formattedQuestion.answer - 1, 0, item.correct_answer);
            answerChoices.forEach((choice, index) => {
                formattedQuestion[`choice${index + 1}`] = decodeHTML(choice);
            });
            return formattedQuestion;
        });
        if (!isValidQuestions(questions)) {
            throw new Error("Trivia API returned invalid question data");
        }
        startGame();
    })
    .catch(error => {
        console.error(error);
        loadLocalQuestions().catch(localError => {
            console.error(localError);
            acceptingAnswers = false;
            loader.classList.add("hidden");
            game.classList.remove("hidden");
            question.innerText = "Could not load questions. Check your connection and refresh.";
        });
    });

choices.forEach(choice => {
    choice.parentElement.addEventListener("click", () => {
        if (!acceptingAnswers) return;

        acceptingAnswers = false;
        const selectedAnswer = choice.dataset.number;
        const classToApply = selectedAnswer == currentQuestion.answer ? "correct" : "incorrect";
        if (classToApply === "correct") {
            incrementScore(correct_bonus);
        }
        choice.parentElement.classList.add(classToApply);
        setTimeout(() => {
            choice.parentElement.classList.remove(classToApply);
            getNewQuestion();
        }, 1000);
    });
});