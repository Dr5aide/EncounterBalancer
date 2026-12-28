const Attributes = Object.freeze({
    MIGHT: "MIG",
    AGILITY: "AGI",
    CHARISMA: "CHA",
    INTELLIGENCE: "INT"
});
// Simplified positioning. All lines are in one row and the distance between two characters is the
// number of steps between their lines.
// "Out of combat" can't be entered yet. It is meant for cover and recovery later on.
const Lines = Object.freeze({
    PLAYER_OUT_OF_COMBAT: 0,
    PLAYER_BACKLINE: 1,
    PLAYER_FRONTLINE: 2,
    ENEMY_FRONTLINE: 3,
    ENEMY_BACKLINE: 4,
    ENEMY_OUT_OF_COMBAT: 5
});
// Highest distance in lines that an attack can reach. Also used as the preferred distance of a
// character.
const AttackRanges = Object.freeze({
    MELEE: 1,
    RANGED: 2,
    LONG_RANGED: 3
});
const DamageTypes = Object.freeze({
    BLUDGEONING: "bludgeoning",
    PIERCING: "piercing",
    SLASHING: "slashing",
    COLD: "cold",
    FIRE: "fire",
    LIGHTNING: "lightning",
    PSYCHIC: "psychic",
    RADIANT: "radiant",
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
    TPK: "TPK"
});

function getInitializedStatusConditionsList() {
    const conditions = {};
    for (let condition in StatusConditions) {
        conditions[StatusConditions[condition]] = 0;
    }
    return conditions;
}
