var character_playerSide = [];
// Player side at the start of the fight, without characters spawned later
var startingPlayers = [];
var character_enemySide = [];
var playerTurnsTaken = 0;
var numberOfFights = 100;
// Selected in the settings, either one of the AmbushTypes or randomAmbush
var ambushSetting = AmbushTypes.NONE;
const randomAmbush = "random";
// Ambush of the current fight and its outcome
var ambush = AmbushTypes.NONE;
var numberOfDefenders = 0;
var numberOfSurprised = 0;
const maxRounds = 100;
const closeWinThreshhold = 3; // a third
var additionalSpawnIndex = 1;
// Statistics
var totalEasyWins = 0;
var totalNormalWins = 0;
var totalCloseWins = 0;
var totalAllKnockedOut = 0;
var totalTPKs = 0;

function init() {
    // init radio buttons for enemy scenarios
    var radioGroup = document.getElementById("radioGroupPlayerScenarios");
    for (let i = 0; i < scenarios.length; i++) {
        // Create radio input
        const radioInput = document.createElement("input");
        radioInput.type = "radio";
        radioInput.className = "form-check-input";
        radioInput.name = "dynamicRadioPlayers";
        radioInput.id = `radio-${i}-Players`;
        radioInput.value = i;

        // Create label
        const radioLabel = document.createElement("label");
        radioLabel.className = "form-check-label";
        radioLabel.htmlFor = radioInput.id;
        radioLabel.textContent = scenarios[i].name;

        // Create wrapper div
        const radioWrapper = document.createElement("div");
        radioWrapper.className = "form-check";
        radioWrapper.appendChild(radioInput);
        radioWrapper.appendChild(radioLabel);

        // Append the wrapper div to the radioGroup
        radioGroup.appendChild(radioWrapper);

        // Automatically select the first radio button
        if (i == 0) {
            radioInput.checked = true;
        }
    }
    // init radio buttons for enemy scenarios
    radioGroup = document.getElementById("radioGroupEnemyScenarios");
    for (let i = 0; i < scenarios.length; i++) {
        // Create radio input
        const radioInput = document.createElement("input");
        radioInput.type = "radio";
        radioInput.className = "form-check-input";
        radioInput.name = "dynamicRadioEnemies";
        radioInput.id = `radio-${i}-Enemies`;
        radioInput.value = i;

        // Create label
        const radioLabel = document.createElement("label");
        radioLabel.className = "form-check-label";
        radioLabel.htmlFor = radioInput.id;
        radioLabel.textContent = scenarios[i].name;

        // Create wrapper div
        const radioWrapper = document.createElement("div");
        radioWrapper.className = "form-check";
        radioWrapper.appendChild(radioInput);
        radioWrapper.appendChild(radioLabel);

        // Append the wrapper div to the radioGroup
        radioGroup.appendChild(radioWrapper);

        // Automatically select the first radio button
        if (i == 0) {
            radioInput.checked = true;
        }
    }
    // init StatblockButtonContainer
    initStatblocks();
}

function simulate() {
    numberOfFights = readNumberInput({ id: "NumberOfFights", min: 1, fallback: numberOfFights });
    //numberOfPlayers = parseInt(document.getElementById("NumberOfPlayers").value);
    ambushSetting = document.getElementById("Ambush").value;
    //
    var tableBody = document.getElementById("tableContent");
    tableBody.innerHTML = "";
    //
    resetStatistics();
    for (let i = 0; i < numberOfFights; i++) {
        startGroupFigth();
        //
        noteStatistics();
        // Create a new row
        const newRow = document.createElement("tr");
        // Create the cells for the row
        const cell1 = document.createElement("td");
        const cell2 = document.createElement("td");
        const cell3 = document.createElement("td");
        // Fill the cells with values
        cell1.innerHTML = getResult();
        cell2.textContent = parseFloat(playerTurnsTaken.toFixed(2));
        cell3.innerHTML = getSurprisedResult();
        // Append the cells to the new row
        newRow.appendChild(cell1);
        newRow.appendChild(cell2);
        newRow.appendChild(cell3);
        // Append the new row to the table body
        tableBody.appendChild(newRow);
    }
    displayStatistics();
}

// Reads a number input. Empty or invalid input is replaced with the last valid value.
function readNumberInput({ id, min, fallback }) {
    const input = document.getElementById(id);
    var value = parseInt(input.value);
    if (isNaN(value) || value < min) {
        value = fallback;
        input.value = fallback;
    }
    return value;
}

function resetStatistics() {
    totalEasyWins = 0;
    totalNormalWins = 0;
    totalCloseWins = 0;
    totalAllKnockedOut = 0;
    totalTPKs = 0;
}

function noteStatistics() {
    switch (getResultType()) {
        case ResultTypes.EASY_WIN:
            totalEasyWins++;
            break;
        case ResultTypes.NORMAL_WIN:
            totalNormalWins++;
            break;
        case ResultTypes.CLOSE_WIN:
            totalCloseWins++;
            break;
        case ResultTypes.ALL_KNOCKED_OUT:
            totalAllKnockedOut++;
            break;
        case ResultTypes.TPK:
            totalTPKs++;
            break;
    }
}

function displayStatistics() {
    document.getElementById("EasyWinField").innerHTML =
        "Easy win: " + Math.round((totalEasyWins / numberOfFights) * 100) + "%";
    document.getElementById("NormalWinField").innerHTML =
        '<span style="color: green;">Normal win: ' +
        Math.round((totalNormalWins / numberOfFights) * 100) +
        "%</span>";
    document.getElementById("CloseWinField").innerHTML =
        '<span style="color: yellow;">Close win: ' +
        Math.round((totalCloseWins / numberOfFights) * 100) +
        "%</span>";
    document.getElementById("AllKnockedOutField").innerHTML =
        '<span style="color: orange;">All KO: ' +
        Math.round((totalAllKnockedOut / numberOfFights) * 100) +
        "%</span>";
    document.getElementById("TPKField").innerHTML =
        '<span style="color: red;">TPK: ' +
        Math.round((totalTPKs / numberOfFights) * 100) +
        "%</span>";
}

function startGroupFigth() {
    // reset variables
    additionalSpawnIndex = 1;
    ambush = pickAmbush();
    // playerSide
    loadPlayerScenario();
    // enemySide
    loadEnemyScenario();
    //
    console.log("Fight");
    console.log(character_playerSide);
    console.log("vs");
    console.log(character_enemySide);
    // actual fight
    fight(character_playerSide, character_enemySide);
    sumUpFigth();
}

function loadPlayerScenario() {
    character_playerSide = [];
    //
    const radioGroup = document.getElementById("radioGroupPlayerScenarios");
    // Get all radio inputs
    const radios = radioGroup.querySelectorAll('input[type="radio"]');
    // Default value if no radio button is selected
    let selectedIndex = -1;
    // Find the index of the selected radio button
    radios.forEach((radio, index) => {
        if (radio.checked) {
            selectedIndex = index;
        }
    });
    // Instatiate the Scenario
    for (let i = 0; i < scenarios[selectedIndex].characters.length; i++) {
        var iPlayer = scenarios[selectedIndex].characters[i];
        addPlayer({ playerBlueprint: iPlayer });
    }
}
function loadEnemyScenario() {
    character_enemySide = [];
    //
    const radioGroup = document.getElementById("radioGroupEnemyScenarios");
    // Get all radio inputs
    const radios = radioGroup.querySelectorAll('input[type="radio"]');
    // Default value if no radio button is selected
    let selectedIndex = -1;
    // Find the index of the selected radio button
    radios.forEach((radio, index) => {
        if (radio.checked) {
            selectedIndex = index;
        }
    });
    // Instatiate the Scenario
    for (let i = 0; i < scenarios[selectedIndex].characters.length; i++) {
        var iEnemy = scenarios[selectedIndex].characters[i];
        addEnemy({ enemyBlueprint: iEnemy });
    }
}

function addPlayer({ playerBlueprint }) {
    var spawnedPlayer = new playerBlueprint.class(playerBlueprint.constructorObject);
    spawnedPlayer.name = "Player " + spawnedPlayer.name;
    // Only PCs have Death's Door. Monsters die at 0 HP, even when they are on the player side
    spawnedPlayer.hasDeathsDoor = spawnedPlayer instanceof PlayerCharacter;
    character_playerSide.push(spawnedPlayer);
}
function addEnemy({ enemyBlueprint }) {
    var spawnedEnemy = new enemyBlueprint.class(enemyBlueprint.constructorObject);
    spawnedEnemy.name = "Enemy " + spawnedEnemy.name;
    character_enemySide.push(spawnedEnemy);
}

function sumUpFigth() {
    if (charactersStillAlive(character_playerSide)) {
        console.log("Players won.");
    }
    if (charactersStillAlive(character_enemySide)) {
        console.log("Enemies won.");
    }
    console.log("Players knocked out: " + numberOfPlayersKnockedOut());
    console.log("Players still alive: " + numberOfPlayersAlive());
    console.log("Enemies still alive: " + numberOfEnemiesAlive());
    console.log("Turns until end: " + playerTurnsTaken);
}

// Rates a fight by how many players were knocked out at any point, even if they recovered
function getResultType() {
    var knockedOut = numberOfPlayersKnockedOut();
    if (numberOfPlayersAlive() == 0) {
        return ResultTypes.TPK;
    }
    if (knockedOut == startingPlayers.length) {
        return ResultTypes.ALL_KNOCKED_OUT;
    }
    if (knockedOut == 0) {
        return ResultTypes.EASY_WIN;
    }
    if (startingPlayers.length - knockedOut > startingPlayers.length / closeWinThreshhold) {
        return ResultTypes.NORMAL_WIN;
    }
    return ResultTypes.CLOSE_WIN;
}

function getResult() {
    switch (getResultType()) {
        case ResultTypes.EASY_WIN:
            return "None knocked out";
        case ResultTypes.NORMAL_WIN:
            return (
                '<span style="color: green;">' + numberOfPlayersKnockedOut() + " knocked out</span>"
            );
        case ResultTypes.CLOSE_WIN:
            return (
                '<span style="color: yellow;">' +
                numberOfPlayersKnockedOut() +
                " knocked out</span>"
            );
        case ResultTypes.ALL_KNOCKED_OUT:
            return '<span style="color: orange;">All knocked out</span>';
        case ResultTypes.TPK:
            return '<span style="color: red;">TPK</span>';
    }
}

// "Random" picks one of the three variants with equal chance for each fight
function pickAmbush() {
    if (ambushSetting != randomAmbush) {
        return ambushSetting;
    }
    var variants = Object.values(AmbushTypes);
    return variants[rollDice({ dice: variants.length, advantage: 0 }) - 1];
}

// Surprised players are bad for the party (red), surprised enemies are good (green)
function getSurprisedResult() {
    if (ambush == AmbushTypes.NONE) {
        return "No ambush";
    }
    if (numberOfSurprised == 0) {
        return "None";
    }
    var color = ambush == AmbushTypes.ENEMIES ? "red" : "green";
    var text = ambush == AmbushTypes.ENEMIES ? "Players" : "Enemies";
    // Only possible when the defenders differ in Passive Awareness or Surprised Immunity
    if (numberOfSurprised < numberOfDefenders) {
        text = numberOfSurprised + " of " + numberOfDefenders + " " + text;
    }
    return '<span style="color: ' + color + ';">' + text + "</span>";
}

// Surprise (p. 148): Creatures that are unaware of the impending fight are Surprised.
// Every ambusher makes a Stealth Check against the Passive Awareness of each defender. Noticing a
// single ambusher is enough to be aware of the fight, so only the lowest Check matters.
function rollAmbush({ ambushers, defenders }) {
    var lowestStealth = Math.min(...ambushers.map((ambusher) => ambusher.rollStealth()));
    defenders.forEach((defender) => {
        if (!defender.hasSurprisedImmunity && lowestStealth >= defender.getPassiveAwareness()) {
            console.log(defender.name + " is surprised");
            defender.becomeSurprised();
        } else {
            console.log(defender.name + " notices the ambush");
        }
    });
    numberOfDefenders = defenders.length;
    numberOfSurprised = defenders.filter(
        (defender) => defender.statusConditions[StatusConditions.SURPRISED]
    ).length;
}

// Initiative (p. 148-151): There are as many Enemy Turns as PC Turns per Round and both sides
// alternate. The players go first, unless at least half of them are Surprised.
function fight(character_playerSide, character_enemySide) {
    startingPlayers = [...character_playerSide];
    if (ambush == AmbushTypes.ENEMIES) {
        rollAmbush({ ambushers: character_enemySide, defenders: startingPlayers });
    } else if (ambush == AmbushTypes.PLAYERS) {
        rollAmbush({ ambushers: startingPlayers, defenders: character_enemySide });
    }
    var numberOfSurprisedPlayers = startingPlayers.filter(
        (player) => player.statusConditions[StatusConditions.SURPRISED]
    ).length;
    var playersFirst = numberOfSurprisedPlayers < startingPlayers.length / 2;
    // Distribute the enemies over the Enemy Turns. With fewer enemies than players some stay empty.
    // Characters spawned mid-fight take their turn through their master, so they aren't included.
    var turnsPerRound = startingPlayers.length;
    var enemyTurns = startingPlayers.map(() => []);
    character_enemySide.forEach((enemy, i) => enemyTurns[i % turnsPerRound].push(enemy));
    // takeTurns
    playerTurnsTaken = 0;
    for (let turn = 0; turn < maxRounds * turnsPerRound; turn++) {
        var playerTurn = {
            characters: [startingPlayers[turn % turnsPerRound]],
            enemyList: character_enemySide,
            allyList: character_playerSide
        };
        var enemyTurn = {
            characters: enemyTurns[turn % turnsPerRound],
            enemyList: character_playerSide,
            allyList: character_enemySide
        };
        var turnPair = playersFirst ? [playerTurn, enemyTurn] : [enemyTurn, playerTurn];
        for (let side of turnPair) {
            for (let character of side.characters) {
                character.takeTurn({ enemyList: side.enemyList, allyList: side.allyList });
                character.resetAfterTurn();
                if (
                    !(
                        charactersStillAlive(character_playerSide) &&
                        charactersStillAlive(character_enemySide)
                    )
                ) {
                    playerTurnsTaken = (turn + 1) / turnsPerRound;
                    return;
                }
            }
        }
    }
    playerTurnsTaken = maxRounds;
}

function charactersStillAlive(characterArray) {
    if (numberOfCharactersStillAlive(characterArray) > 0) {
        return true;
    }
    return false;
}

function numberOfPlayersAlive() {
    return numberOfCharactersStillAlive(character_playerSide);
}
function numberOfPlayersKnockedOut() {
    return startingPlayers.filter((player) => player.wasKnockedOut).length;
}
function numberOfEnemiesAlive() {
    return numberOfCharactersStillAlive(character_enemySide);
}
function numberOfCharactersStillAlive(characterArray) {
    var numberStillAlive = 0;
    for (let i = 0; i < characterArray.length; i++) {
        if (!characterArray[i].isDead()) {
            numberStillAlive++;
        }
    }
    return numberStillAlive;
}

function isThisAnEnemy(character) {
    for (let i = 0; i < character_enemySide.length; i++) {
        if (character_enemySide[i] == character) {
            return true;
        }
    }
    return false;
}

function getEnemyArrayFor(character) {
    for (let i = 0; i < character_enemySide.length; i++) {
        if (character_enemySide[i] == character) {
            return character_playerSide;
        }
    }
    return character_enemySide;
}
