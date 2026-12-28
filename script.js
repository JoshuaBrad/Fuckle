
// ============================================================
// FARKLE
// ============================================================

// -------------------- GAME SETTINGS --------------------

const DICE_COUNT = 6;
const ENTRY_SCORE = 500;
const WIN_SCORE = 10000;

// -------------------- GAME STATE --------------------

let dice = [];
let selectedDice = [];
let keptDice = [];

let turnPts = 0;
let totalPts = 0;

let hasRolled = false;
let gameOver = false;

let turnFinished = false;

let gameStarted = false;
let orderDieRolling = false;

// ============================================================
// DISPLAY FUNCTIONS
// ============================================================

function updateScores() {
    document.getElementById("score").innerText = totalPts;
    document.getElementById("turnScore").innerText = turnPts;
}


function renderDice() {

    const activeBox = document.getElementById("activeDice");
    const keptBox = document.getElementById("keptDice");

    activeBox.innerHTML = "<legend>Active</legend>";
    keptBox.innerHTML = "<legend>Kept</legend>";

    dice.forEach((value, index) => {

        const img = document.createElement("img");

        img.src = `images/${["", "one", "two", "three", "four", "five", "six"][value]}.png`;
        img.alt = `Dice ${value}`;

        if (selectedDice[index]) {
            img.classList.add("picked");
        }

        img.onclick = () => keepDice(index);

        activeBox.appendChild(img);
    });

    keptDice.forEach(value => {

        const img = document.createElement("img");

        img.src = `images/${["", "one", "two", "three", "four", "five", "six"][value]}.png`;
        img.alt = `Kept dice ${value}`;

        keptBox.appendChild(img);
    });

    updateScores();
}


// ============================================================
// DICE THROW FUNCTION
// ============================================================

function throwDice() {

if (orderDieRolling) return;

if (!gameStarted) {
    gameStarted = true;
    document.getElementById("orderRoller").style.display = "none";
}

    if (gameOver) return;

    // Start a fresh turn after a Farkle
    if (turnFinished) {

        resetTurn();

        rollNewDice(DICE_COUNT);

        hasRolled = true;

        return;
    }

    // First throw of a turn
    if (!hasRolled) {

        rollNewDice(DICE_COUNT);

        hasRolled = true;

        return;
    }

    const selected = dice.filter(
        (value, index) => selectedDice[index]
    );

    if (selected.length === 0) {
        showMessage("Select at least one scoring die!");
        return;
    }

    const points = calcScore(selected);

    if (points === 0) {
        showMessage("Those dice don't make a scoring combination!");
        return;
    }

    turnPts += points;

    keptDice.push(...selected);

    const remaining = dice.filter(
        (value, index) => !selectedDice[index]
    );

    selectedDice = [];

    showMessage("");

    // Hot dice
    if (remaining.length === 0) {

        keptDice = [];

        rollNewDice(DICE_COUNT);

        return;
    }

    rollNewDice(remaining.length);
}


// ============================================================
// ROLL NEW DICE
// ============================================================

function rollNewDice(amount) {

    dice = [];
    selectedDice = [];

    for (let i = 0; i < amount; i++) {

        dice.push(Math.floor(Math.random() * 6) + 1);

        selectedDice.push(false);
    }

    // Check whether the new roll contains any scoring
    if (!canScore(dice)) {
        farkle();
        return;
    }

    renderDice();
}


// ============================================================
// KEEP DICE FUNCTION
// ============================================================

function keepDice(index) {

    if (gameOver || !hasRolled) return;

    selectedDice[index] = !selectedDice[index];

    renderDice();
}


// ============================================================
// CALCULATE SCORE
// ============================================================

function calcScore(values) {

    if (values.length === 0) return 0;

    const counts = [0, 0, 0, 0, 0, 0, 0];

    values.forEach(value => counts[value]++);

    let pairs = 0;
    let triples = 0;

    for (let i = 1; i <= 6; i++) {

        if (counts[i] === 2) pairs++;

        if (counts[i] === 3) triples++;
    }

    // SPECIAL COMBINATIONS

    // 1-6 Straight
    if (values.length === 6 &&
        counts.slice(1).every(count => count === 1)) {
        return 1500;
    }

    // Three pairs
    if (values.length === 6 && pairs === 3) {
        return 1500;
    }

    // Two triplets
    if (values.length === 6 && triples === 2) {
        return 2500;
    }

    // Four of a kind with a pair
    if (values.length === 6 &&
        counts.some(count => count === 4) &&
        pairs === 1) {
        return 1500;
    }

    // NORMAL SCORING

    let points = 0;

    for (let i = 1; i <= 6; i++) {

        const count = counts[i];

        // Three or more of a kind
        if (count >= 3) {

            if (count === 3) {
                points += (i === 1) ? 300 : i * 100;
            }

            if (count === 4) points += 1000;

            if (count === 5) points += 2000;

            if (count === 6) points += 3000;
        }

        // Individual ones
        else if (i === 1) {
            points += count * 100;
        }

        // Individual fives
        else if (i === 5) {
            points += count * 50;
        }
    }

    return points;
}


// ============================================================
// CHECK WHETHER DICE CAN SCORE
// ============================================================

function canScore(values) {

    const length = values.length;

    // Check every possible non-empty combination
    for (let mask = 1; mask < (1 << length); mask++) {

        const combination = [];

        for (let i = 0; i < length; i++) {

            if (mask & (1 << i)) {
                combination.push(values[i]);
            }
        }

        if (calcScore(combination) > 0) {
            return true;
        }
    }

    return false;
}


// ============================================================
// FARKLE
// ============================================================

function farkle() {

    turnPts = 0;

    // Keep the dice visible!
    // Don't clear dice or keptDice.

    selectedDice = [];

    hasRolled = false;

    turnFinished = true;

    showMessage("FARKLE! Turn lost. Throw dice to start again.", "farkle");

    renderDice();
}


// ============================================================
// END TURN
// ============================================================

function endTurn() {

    if (turnFinished) return;
    if (gameOver) return;

    // Score any currently selected dice before banking
    if (hasRolled) {

        const selected = dice.filter((value, index) => selectedDice[index]);

        if (selected.length > 0) {

            const points = calcScore(selected);

            if (points === 0) {
                alert("Those dice do not make a scoring combination!");
                return;
            }

            turnPts += points;
        }
    }

    // Nothing to bank
    if (turnPts === 0) {
        alert("You have no points to bank!");
        return;
    }

    // Entry requirement
    if (totalPts === 0 && turnPts < ENTRY_SCORE) {

        alert(`You need at least ${ENTRY_SCORE} points to get on the board!`);

        turnPts = 0;

        resetTurn();

        return;
    }

    // Bank points
    totalPts += turnPts;

    alert(`You banked ${turnPts} points!`);

    turnPts = 0;

    resetTurn();

    // Check for winner
    if (totalPts >= WIN_SCORE) {

        gameOver = true;

        alert("CONGRATULATIONS! YOU WON!");
    }
}


// ============================================================
// RESET TURN
// ============================================================

function resetTurn() {
    turnFinished = false;
showMessage("");
    dice = [];
    selectedDice = [];
    keptDice = [];

    hasRolled = false;

    renderDice();
}


function showMessage(message, type = "") {

    const box = document.getElementById("gameMessage");

    box.innerText = message;
    box.className = "game-message " + type;
}

// ============================================================
// RESET GAME
// ============================================================

function resetGame() {

gameStarted = false;
orderDieRolling = false;

document.getElementById("orderRoller").style.display = "block";
document.getElementById("orderDie").src = "images/one.png";
document.getElementById("orderDie").classList.remove("rolling");
document.getElementById("btnOrderRoll").disabled = false;
document.getElementById("orderMessage").textContent =
    "Roll to determine starting order.";
    totalPts = 0;
    turnPts = 0;

    dice = [];
    selectedDice = [];
    keptDice = [];

    hasRolled = false;
    turnFinished = false;
    gameOver = false;

    renderDice();

    showMessage("New game started!");

}

function rollOrderDie() {

    if (gameStarted || orderDieRolling) return;

    orderDieRolling = true;

    const die = document.getElementById("orderDie");
    const button = document.getElementById("btnOrderRoll");
    const message = document.getElementById("orderMessage");

    button.disabled = true;
    message.textContent = "Rolling...";

    die.classList.add("rolling");

    let rollCount = 0;

    const animation = setInterval(() => {

        const temporaryRoll = Math.floor(Math.random() * 6) + 1;

        die.src = `images/${["", "one", "two", "three", "four", "five", "six"][temporaryRoll]}.png`;

        rollCount++;

        if (rollCount >= 12) {

            clearInterval(animation);

            const finalRoll = Math.floor(Math.random() * 6) + 1;

            die.src = `images/${["", "one", "two", "three", "four", "five", "six"][finalRoll]}.png`;

            die.classList.remove("rolling");

            message.textContent = `You rolled a ${finalRoll}!`;

            button.disabled = false;
            orderDieRolling = false;
        }

    }, 90);
}