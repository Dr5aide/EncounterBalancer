// Setup of both sides: a scenario selection and a list of all creatures with their quantity.
// side is either "Player" or "Enemy" and prefix of the element ids.
function initParty(side) {
    const select = document.getElementById(side + "Scenario");
    scenarios.forEach((scenario, i) => select.add(new Option(scenario.name, i)));
    //
    const list = document.getElementById(side + "Creatures");
    creatures.forEach((creature, i) => {
        // Create quantity input
        const input = document.createElement("input");
        input.type = "number";
        input.className = "form-control form-control-sm";
        input.style = "flex: 0 0 48px; padding: 2px 4px; margin-right: 6px;";
        input.id = getQuantityId(side, i);
        input.min = 0;
        input.step = 1;
        input.value = 0;

        // Create label
        const label = document.createElement("label");
        label.className = "mb-0";
        label.style = "min-width: 0;";
        label.htmlFor = input.id;
        label.textContent = creature.constructorObject.name;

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

function getQuantityId(side, creatureIndex) {
    return side + "Quantity-" + creatureIndex;
}

// Sets the quantities to the selected scenario. All creatures that aren't part of it are set to 0.
function loadScenario(side) {
    const scenario = scenarios[document.getElementById(side + "Scenario").value];
    creatures.forEach((creature, i) => {
        const entry = scenario.party.find(
            (partyEntry) => partyEntry.creature == creature.constructorObject.name
        );
        document.getElementById(getQuantityId(side, i)).value = entry ? entry.quantity : 0;
    });
}

// Returns one blueprint for each creature. Creatures that appear more than once are numbered.
function readParty(side) {
    var party = [];
    creatures.forEach((creature, i) => {
        const quantity = readNumberInput({ id: getQuantityId(side, i), min: 0, fallback: 0 });
        for (let number = 1; number <= quantity; number++) {
            const name = creature.constructorObject.name + (quantity > 1 ? " " + number : "");
            party.push({
                class: creature.class,
                constructorObject: { ...creature.constructorObject, name: name }
            });
        }
    });
    return party;
}
