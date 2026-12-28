// Setup of both sides: a scenario selection and a list of all characters with their quantity.
// side is either "Player" or "Enemy" and prefix of the element ids.
function initParty(side) {
    const select = document.getElementById(side + "Scenario");
    scenarios.forEach((scenario, i) => select.add(new Option(scenario.name, i)));
    //
    const list = document.getElementById(side + "Characters");
    characters.forEach((character, i) => {
        // Create quantity input
        const input = document.createElement("input");
        input.type = "number";
        input.className = "form-control form-control-sm";
        input.style = "flex: 0 0 48px; padding: 2px 4px; margin-right: 6px;";
        input.id = getQuantityId(side, i);
        input.min = 0;
        input.step = 1;
        input.value = 0;
        input.addEventListener("input", () => updateTotal(side));

        // Create label
        const label = document.createElement("label");
        label.className = "mb-0";
        label.style = "min-width: 0;";
        label.htmlFor = input.id;
        label.textContent = character.constructorObject.name;

        // Create wrapper div
        const wrapper = document.createElement("div");
        wrapper.className = "d-flex align-items-center mb-1";
        wrapper.appendChild(input);
        wrapper.appendChild(label);
        list.appendChild(wrapper);
    });
    // Start with the first scenario
    loadScenario(side);
}

function getQuantityId(side, characterIndex) {
    return side + "Quantity-" + characterIndex;
}

// Sets the quantities to the selected scenario. All characters that aren't part of it are set to 0.
function loadScenario(side) {
    const scenario = scenarios[document.getElementById(side + "Scenario").value];
    characters.forEach((character, i) => {
        const entry = scenario.party.find(
            (partyEntry) => partyEntry.character == character.constructorObject.name
        );
        document.getElementById(getQuantityId(side, i)).value = entry ? entry.quantity : 0;
    });
    updateTotal(side);
}

// Shows the number of characters next to the title of the list. Empty or invalid inputs count as 0.
function updateTotal(side) {
    const total = characters
        .map((character, i) => parseInt(document.getElementById(getQuantityId(side, i)).value))
        .reduce((sum, quantity) => sum + (quantity > 0 ? quantity : 0), 0);
    document.getElementById(side + "Total").textContent = "(" + total + ")";
}

// Returns one blueprint for each character. Characters that appear more than once are numbered.
function readParty(side) {
    var party = [];
    characters.forEach((character, i) => {
        const quantity = readNumberInput({ id: getQuantityId(side, i), min: 0, fallback: 0 });
        for (let number = 1; number <= quantity; number++) {
            const name = character.constructorObject.name + (quantity > 1 ? " " + number : "");
            party.push({
                class: character.class,
                constructorObject: { ...character.constructorObject, name: name }
            });
        }
    });
    return party;
}
