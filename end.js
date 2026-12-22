const username = document.getElementById("username");
const saveScoreBtn = document.getElementById("saveScoreBtn");
const finalScore = document.getElementById("finalScore");
let mostRecentScore = null;
let highScores = [];
const max_high_scores = 5;

try {
    mostRecentScore = localStorage.getItem("mostRecentScore");
} catch (error) {
    console.error("Could not read the most recent score.", error);
}

try {
    const storedScores = localStorage.getItem("highScores");
    if (storedScores !== null) {
        const parsedScores = JSON.parse(storedScores);
        if (Array.isArray(parsedScores)) {
            highScores = parsedScores.filter(score => score && typeof score.name === "string" && Number.isFinite(Number(score.score)));
        } else {
            console.error("Saved high scores are not a list; starting with an empty list.");
        }
    }
} catch (error) {
    console.error("Could not read saved high scores; starting with an empty list.", error);
}

finalScore.innerText = mostRecentScore !== null ? mostRecentScore : 0;
username.addEventListener("input", () => {
    saveScoreBtn.disabled = username.value.trim().length === 0;
});

function saveHighScore(event) {
    event.preventDefault();
    const name = username.value.trim();
    if (!name) {
        saveScoreBtn.disabled = true;
        return;
    }

    const updatedScores = [...highScores, { score: mostRecentScore, name }];
    updatedScores.sort((a, b) => Number(b.score) - Number(a.score));
    updatedScores.splice(max_high_scores);

    try {
        localStorage.setItem("highScores", JSON.stringify(updatedScores));
        window.location.assign("index.html");
    } catch (error) {
        console.error("Could not save high scores.", error);
        window.alert("Could not save your score. Check your browser storage settings and try again.");
    }
}