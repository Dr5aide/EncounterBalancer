const DamageTypes = Object.freeze({
    BLUDGEONING: "bludgeoning",
    PIERCING: "piercing",
    SLASHING: "slashing",
    BLEED: "bleed"
});
const StatusConditions = Object.freeze({
    EXPOSED: "exposed",
    PRONE: "prone",
    IMPAIRED: "impaired",
    DAZED: "dazed",
    BLEEDING: "bleeding"
});

function getInitializedStatusConditionsList() {
    const conditions = {};
    for (let condition in StatusConditions) {
        conditions[StatusConditions[condition]] = 0;
    }
    return conditions;
}
