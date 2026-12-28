function initStatblocks() {
    const buttonContainer = document.getElementById("StatblockButtonContainer");
    var allCharacters = getAllCharacters();
    for (let i = 0; i < allCharacters.length; i++) {
        // Create a wrapper div for the label and button
        const wrapperDiv = document.createElement("div");
        wrapperDiv.className = "mb-2 d-flex align-items-center";

        // Create the label
        const label = document.createElement("label");
        label.className = "mr-2";
        label.textContent = removeDigitFromEnd(allCharacters[i].name);
        label.htmlFor = `button-${i}`;
        label.style = "margin-left: 10px;";

        // Create the button
        const button = document.createElement("button");
        button.className = "btn btn-primary";
        button.id = `button-${i}`;
        button.textContent = "📝";
        button.setAttribute("data-bs-toggle", "modal");
        button.setAttribute("data-bs-target", "#StatblockModal");

        // Add an event listener to call fillModal() and open the modal
        button.addEventListener("click", function () {
            fillModal(i);
        });

        // Append the label and button to the wrapper div
        wrapperDiv.appendChild(button);
        wrapperDiv.appendChild(label);

        // Append the wrapper div to the buttonContainer
        buttonContainer.appendChild(wrapperDiv);
    }
}

function fillModal(index) {
    const tableBody = document.getElementById("StatblockTableBody");
    tableBody.innerHTML = ""; // Clear any existing rows

    const character = getAllCharacters()[index]; // Assuming getAllCharacters() returns an array of character objects
    character["Save DC"] = character.getSaveDC();
    character["Stealth"] = character.getStealthModifier();
    character["Passive Awareness"] = character.getPassiveAwareness();
    Object.values(Attributes).forEach((attribute) => {
        character[attribute + " Save"] = character.getSaveModifier(attribute);
    });

    // Define an array of keys that you want to display in the table
    const keysToDisplay = [
        "MIG",
        "AGI",
        "CHA",
        "INT",
        "prime",
        "Lvl",
        "CM",
        "tier",
        "AP",
        "SP",
        "MP",
        "HP",
        "precisionArmor",
        "areaArmor",
        "PD",
        "AD",
        "Save DC",
        "MIG Save",
        "AGI Save",
        "CHA Save",
        "INT Save",
        "Stealth",
        "Passive Awareness"
    ];

    // Iterate over the character properties and populate the table
    keysToDisplay.forEach((key) => {
        if (character.hasOwnProperty(key)) {
            const row = document.createElement("tr");

            const keyCell = document.createElement("td");
            keyCell.textContent = key;

            const valueCell = document.createElement("td");
            valueCell.textContent = character[key];

            row.appendChild(keyCell);
            row.appendChild(valueCell);

            tableBody.appendChild(row);
        }
    });
}

function getAllCharacters() {
    var exampleCharacters = [];
    for (let i = 0; i < scenarios.length; i++) {
        var enemyBlueprint = scenarios[i].characters[0];
        exampleCharacters[i] = new enemyBlueprint.class(enemyBlueprint.constructorObject);
    }
    return exampleCharacters;
}

function removeDigitFromEnd(str) {
    // Check if the last character is a digit
    if (str.length > 0 && /\d$/.test(str)) {
        // Remove the last character and return the string
        return str.slice(0, -1);
    }
    // Return the original string if the last character is not a digit
    return str;
}
