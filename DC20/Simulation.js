var character_playerSide = [];
var character_playerSide_ordered = [];
var character_enemySide = [];
var playerTurnsTaken = 0;
var numberOfFights = 100;
var iniativeDC = 20;
var playersFirst;
const closeWinThreshhold = 3; // a third
var additionalSpawnIndex = 1;
// Statistics
var totalEasyWins = 0;
var totalNormalWins = 0;
var totalCloseWins = 0;
var totalTPKs = 0;
var totalInitiativesWon = 0;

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
    iniativeDC = readNumberInput({ id: "IniativeDC", min: 0, fallback: iniativeDC });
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
        // Create two new cells for the row
        const cell1 = document.createElement("td");
        const cell2 = document.createElement("td");
        const cell3 = document.createElement("td");
        // Fill the cells with values
        cell1.innerHTML = getResult();
        cell2.textContent = parseFloat(playerTurnsTaken.toFixed(2));
        cell3.innerHTML = getInitiativeWon();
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
    totalTPKs = 0;
    totalInitiativesWon = 0;
}

function noteStatistics() {
    if (numberOfPlayersAlive() == character_playerSide.length) {
        totalEasyWins++;
    } else if (numberOfPlayersAlive() > character_playerSide_ordered.length / closeWinThreshhold) {
        totalNormalWins++;
    } else if (numberOfPlayersAlive() == 0) {
        totalTPKs++;
    } else {
        totalCloseWins++;
    }
    if (playersFirst) {
        totalInitiativesWon++;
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
    document.getElementById("TPKField").innerHTML =
        '<span style="color: red;">TPK: ' +
        Math.round((totalTPKs / numberOfFights) * 100) +
        "%</span>";
    document.getElementById("InitiativeField").innerHTML =
        "Initiative: " + Math.round((totalInitiativesWon / numberOfFights) * 100) + "%";
}

function startGroupFigth() {
    // reset variables
    additionalSpawnIndex = 1;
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
    console.log("Players still alive: " + numberOfPlayersAlive());
    console.log("Enemies still alive: " + numberOfEnemiesAlive());
    console.log("Turns until end: " + playerTurnsTaken);
}

function getResult() {
    if (numberOfPlayersAlive() == character_playerSide.length) {
        return "All survived";
    }
    if (numberOfPlayersAlive() > character_playerSide_ordered.length / closeWinThreshhold) {
        return '<span style="color: green;">' + numberOfPlayersAlive() + " survived</span>";
    }
    if (numberOfPlayersAlive() == 0) {
        return '<span style="color: red;">TPK</span>';
    }
    return '<span style="color: yellow;">' + numberOfPlayersAlive() + " survived</span>";
}
function getInitiativeWon() {
    if (playersFirst) {
        return '<span style="color: green;"> true </span>';
    } else {
        return '<span style="color: red;"> false </span>';
    }
}

function fight(character_playerSide, character_enemySide) {
    // roll for initiative
    for (let i = 0; i < character_playerSide.length; i++) {
        character_playerSide[i].initiativeRoll = character_playerSide[i].rollFlatAttackCheck({
            advantage: 0
        });
    }
    // order players (as a copy, so the targeting order of the scenario stays untouched)
    character_playerSide_ordered = [...character_playerSide];
    bubbleSortDescending(character_playerSide_ordered, "initiativeRoll");
    // player or enemies first?
    playersFirst = character_playerSide_ordered[0].initiativeRoll > iniativeDC;
    // takeTurns
    // Turns are counted in whole numbers to avoid rounding errors.
    // Characters spawned mid-fight take their turn through their master, so they aren't counted here.
    const playerCount = character_playerSide.length;
    const enemyCount = character_enemySide.length;
    var playerTurnCount = 0;
    var enemyTurnCount = 0;
    while (playerTurnCount < 100 * playerCount) {
        // Determine which teams turn it is (compares the rounds completed by each side)
        var playersTurnProgress = playerTurnCount * enemyCount;
        var enemiesTurnProgress = enemyTurnCount * playerCount;
        var playerTurn;
        if (playersTurnProgress == enemiesTurnProgress) {
            playerTurn = playersFirst;
        }
        if (playersTurnProgress < enemiesTurnProgress) {
            playerTurn = true;
        }
        if (playersTurnProgress > enemiesTurnProgress) {
            playerTurn = false;
        }
        // let the character take a turn
        if (playerTurn) {
            // Determine whose turn it is
            var playerIndex = playerTurnCount % playerCount;
            // take the turn
            character_playerSide_ordered[playerIndex].takeTurn({
                enemyList: character_enemySide,
                allyList: character_playerSide
            });
            character_playerSide_ordered[playerIndex].resetAfterTurn();
            // progress the turn
            playerTurnCount++;
        } else {
            // Determine whose turn it is
            var enemyIndex = enemyTurnCount % enemyCount;
            // take the turn
            character_enemySide[enemyIndex].takeTurn({
                enemyList: character_playerSide,
                allyList: character_enemySide
            });
            character_enemySide[enemyIndex].resetAfterTurn();
            // progress the turn
            enemyTurnCount++;
        }
        if (
            !(
                charactersStillAlive(character_playerSide) &&
                charactersStillAlive(character_enemySide)
            )
        ) {
            break;
        }
    }
    playerTurnsTaken = playerTurnCount / playerCount;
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
function numberOfEnemiesAlive() {
    return numberOfCharactersStillAlive(character_enemySide);
}
function numberOfCharactersStillAlive(characterArray) {
    var numberStillAlive = 0;
    for (let i = 0; i < characterArray.length; i++) {
        if (characterArray[i].getHP() > 0) {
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

//GPT
// Bubble sort function to sort by age
function bubbleSort(arr, key) {
    let len = arr.length;
    let swapped;

    do {
        swapped = false;
        for (let i = 0; i < len - 1; i++) {
            if (arr[i][key] > arr[i + 1][key]) {
                // Swap the elements
                let temp = arr[i];
                arr[i] = arr[i + 1];
                arr[i + 1] = temp;
                swapped = true;
            }
        }
        len--; // reduce the length of the array to be sorted
    } while (swapped);
}
function bubbleSortDescending(arr, key) {
    let len = arr.length;
    let swapped;

    do {
        swapped = false;
        for (let i = 0; i < len - 1; i++) {
            // Change the comparison for descending order
            if (arr[i][key] < arr[i + 1][key]) {
                // Swap the elements
                let temp = arr[i];
                arr[i] = arr[i + 1];
                arr[i + 1] = temp;
                swapped = true;
            }
        }
        len--; // Reduce the length of the array to be sorted
    } while (swapped);
}
