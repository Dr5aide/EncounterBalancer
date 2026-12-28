const Attributes = Object.freeze({
    MIGHT: "MIG",
    AGILITY: "AGI",
    CHARISMA: "CHA",
    INTELLIGENCE: "INT"
});
const DamageTypes = Object.freeze({
    BLUDGEONING: "bludgeoning",
    PIERCING: "piercing",
    SLASHING: "slashing",
    // Can't be reduced by any means, e.g. damage from bleeding
    TRUE: "true"
});
// IMPAIRED and DAZED only affect Checks other than Attack Checks, so they currently have no effect
// in the simulation.
const StatusConditions = Object.freeze({
    EXPOSED: "exposed",
    PRONE: "prone",
    IMPAIRED: "impaired",
    DAZED: "dazed",
    BLEEDING: "bleeding",
    EXHAUSTED: "exhausted",
    SURPRISED: "surprised",
    UNCONSCIOUS: "unconscious"
});

// Which side tries to surprise the other one at the start of a fight
const AmbushTypes = Object.freeze({
    NONE: "none",
    ENEMIES: "enemies",
    PLAYERS: "players"
});
const ResultTypes = Object.freeze({
    EASY_WIN: "easy win",
    NORMAL_WIN: "normal win",
    CLOSE_WIN: "close win",
    ALL_KNOCKED_OUT: "all knocked out",
    TPK: "TPK"
});

function getInitializedStatusConditionsList() {
    const conditions = {};
    for (let condition in StatusConditions) {
        conditions[StatusConditions[condition]] = 0;
    }
    return conditions;
}
