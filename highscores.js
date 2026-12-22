const highScoresList = document.getElementById("highScoresList");
let highScores = [];

try {
    const storedScores = localStorage.getItem("highScores");
    if (storedScores !== null) {
        const parsedScores = JSON.parse(storedScores);
        if (Array.isArray(parsedScores)) {
            highScores = parsedScores.filter(score => score && typeof score.name === "string" && Number.isFinite(Number(score.score)));
        } else {
            console.error("Saved high scores are not a list; showing an empty list.");
        }
    }
} catch (error) {
    console.error("Could not read saved high scores; showing an empty list.", error);
}

highScores.forEach(score => {
    const item = document.createElement("li");
    item.className = "high-score";
    item.textContent = `${score.name} - ${score.score}`;
    highScoresList.appendChild(item);
});