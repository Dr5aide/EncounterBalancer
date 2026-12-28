// Just fold the classes in that you don't need for reference
// All classes are based on the DC20 Core Rules Beta 0.11, p. 222-284. Every class has one simple
// build. Talents, Path Progression and Subclasses aren't included. The only Ancestry Trait is the
// Attribute Increase of a Human.
// To keep them simple, all of them make one big attack per turn and spend the rest of their
// resources on damage. Features that aren't mentioned are left out.

// Gained on each level, starting with level 1
const martialLevelUpHP = [9, 1, 2, 1, 2, 1, 2, 1, 2, 2];
const martialLevelUpSP = [2, 0, 1, 0, 1, 0, 1, 0, 1, 1];
const spellcasterLevelUpHP = [7, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const spellcasterLevelUpMP = [6, 0, 3, 0, 3, 0, 3, 0, 3, 3];

// Adds a permanent bonus to the values of level 1
function withStartingBonus(levelUpValues, bonus) {
    return [levelUpValues[0] + bonus, ...levelUpValues.slice(1)];
}

// All bolt spells cost 1 AP and have a range of 10 Spaces
function getBolt(damageType) {
    return { range: AttackRanges.RANGED, damage: 1, damageType: damageType };
}
// Two one-handed Spell Focuses: Wand (+1 to hit) and Ceremonial Dagger (ignores Close Quarters)
const wandAndDagger = { attackBonus: 1, ignoresCloseQuarters: true };

// Bard, p. 222-224
// Starts with Battle Ballad (+d4 on the first attack of all allies on each turn). After that it
// inspires an ally every turn (+d8 on its next attack) and casts Psi Bolt.
class Bard extends PlayerCharacter {
    constructor(stats) {
        super({
            ...wandAndDagger,
            ...stats,
            levelUpHP: spellcasterLevelUpHP,
            levelUpMP: spellcasterLevelUpMP,
            mainAttack: getBolt(DamageTypes.PSYCHIC)
        });
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToPerform(allyList)) {
            this.perform();
        }
        if (this.wantsToInspire(allyList)) {
            this.inspire(allyList);
        }
        this.attackWithEverything(enemyList);
    }

    isPerforming() {
        return this.isFeatureActive();
    }
    wantsToPerform(allyList) {
        return this.AP >= 2 && this.MP >= 1 && !allyList.some((ally) => ally.isPerforming());
    }
    perform() {
        console.log(this.name + " starts a performance");
        this.AP--;
        this.MP--;
        this.startFeature();
    }

    getAlliesToInspire(allyList) {
        return this.getStandingAllies(allyList).filter((ally) => ally.helpDie == 0);
    }
    wantsToInspire(allyList) {
        return this.AP >= 2 && this.getAlliesToInspire(allyList).length > 0;
    }
    inspire(allyList) {
        var ally = pickRandom(this.getAlliesToInspire(allyList));
        console.log(this.name + " inspires " + ally.name);
        this.AP--;
        ally.helpDie = 8;
    }
}

// Berserker (called Barbarian before Beta 0.11), p. 226-228
// Rages as soon as there is an enemy to attack.
class Berserker extends PlayerCharacter {
    constructor(stats) {
        // Class table plus "Burly" (+3 HP on level 1, +1 HP on level 5)
        var levelUpHP = [9 + 3, 1, 2, 1, 2 + 1, 1, 2, 1, 2, 2];
        super({
            ...stats,
            levelUpHP: levelUpHP,
            levelUpSP: martialLevelUpSP,
            // Greataxe
            mainAttack: {
                range: AttackRanges.MELEE,
                damage: 2,
                damageType: DamageTypes.SLASHING
            }
        });
        this.hasCharged = false;
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToRage(enemyList)) {
            this.rage();
        }
        this.attackWithEverything(enemyList);
    }
    resetAfterTurn() {
        super.resetAfterTurn();
        this.hasCharged = false;
    }
    isRaging() {
        return this.isFeatureActive();
    }

    takeDamage({ damageAmount, damageType }) {
        // Resistance to everything except True damage: halved (rounded up), reduced by at least 1
        if (this.isRaging() && damageType != DamageTypes.TRUE && damageAmount > 0) {
            damageAmount = Math.min(Math.ceil(damageAmount / 2), damageAmount - 1);
        }
        //
        super.takeDamage({ damageAmount, damageType });
    }

    // Charge: moves the last line before an attack for free, once per turn.
    // The rules only allow half of its Speed, which is a bit less than a line.
    payForMovingForward(linesToMove) {
        if (linesToMove == 1 && !this.hasCharged) {
            this.hasCharged = true;
            return;
        }
        super.payForMovingForward(linesToMove);
    }

    // Only rages when there is AP left to attack afterwards
    wantsToRage(enemyList) {
        return (
            !this.isRaging() &&
            this.AP >= 2 &&
            this.SP >= 1 &&
            this.determineTarget(enemyList) !== false
        );
    }
    rage() {
        this.AP--;
        this.SP--;
        this.startFeature();
    }

    // Getter
    getMainDamage(target) {
        return super.getMainDamage(target) + (this.isRaging() ? 1 : 0);
    }
    getPD() {
        return super.getPD() - (this.isRaging() ? 5 : 0);
    }
    getAD() {
        return super.getAD() - (this.isRaging() ? 5 : 0);
    }
    getSaveAdvantage(attribute) {
        var isPhysical = attribute == Attributes.MIGHT || attribute == Attributes.AGILITY;
        return super.getSaveAdvantage(attribute) + (this.isRaging() && isPhysical ? 1 : 0);
    }
}

// Champion, p. 231-233
// Fights with a Greatsword. Every turn it performs Heroic Bash, which can knock the target Prone.
// The free Enhancement of "Maneuver Master" makes up for the damage that the SP would have dealt.
// The Tactical Die (d8) is always used for the attack.
class Champion extends PlayerCharacter {
    constructor(stats) {
        super({
            ...stats,
            levelUpHP: martialLevelUpHP,
            levelUpSP: martialLevelUpSP,
            wearsHeavyArmor: true,
            mainAttack: {
                range: AttackRanges.MELEE,
                damage: 2,
                damageType: DamageTypes.SLASHING
            }
        });
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        //
        this.heroicBash(enemyList);
    }

    heroicBash(enemyList) {
        var isManeuver = this.SP >= 1;
        var result = this.attackWithEverything(enemyList, { bonusDice: [8] });
        if (
            isManeuver &&
            result !== false &&
            result.target.getHP() > 0 &&
            this.forceSave({
                target: result.target,
                attributes: [Attributes.MIGHT],
                effect: "prone"
            }) > 0
        ) {
            console.log(result.target.name + " is knocked prone");
            result.target.statusConditions[StatusConditions.PRONE] = 1;
        }
    }
}

// Cleric, p. 235-238, with the Domains Life and Peace (Heavy Armor, Shield and +1 HP)
// Starts by blessing itself (+3 damage on the next Hit). Heals allies that are close to going
// down and casts Radiant Bolt.
class Cleric extends PlayerCharacter {
    constructor(stats) {
        super({
            ...stats,
            levelUpHP: withStartingBonus(spellcasterLevelUpHP, 1),
            levelUpMP: spellcasterLevelUpMP,
            wearsHeavyArmor: true,
            // Ceremonial Dagger as Spell Focus next to the Shield
            ignoresCloseQuarters: true,
            mainAttack: getBolt(DamageTypes.RADIANT)
        });
        this.canBless = true;
        this.isBlessed = false;
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToHeal(allyList)) {
            this.castHeal(allyList);
        }
        if (this.wantsToBless()) {
            this.bless();
        }
        var result = this.attackWithEverything(enemyList, { bonusDamage: this.isBlessed ? 3 : 0 });
        if (result !== false && result.isHit) {
            this.isBlessed = false;
        }
    }

    // Once per Combat
    wantsToBless() {
        return this.canBless && this.AP >= 2;
    }
    bless() {
        this.AP--;
        this.canBless = false;
        this.isBlessed = true;
    }

    // Everyone in reach with a quarter of the HP or less (Well-Bloodied), including itself
    getAlliesToHeal(allyList) {
        return allyList.filter(
            (ally) =>
                !ally.isDead() &&
                ally.getHP() <= Math.floor(ally.maxHP / 4) &&
                this.getDistanceTo(ally) <= AttackRanges.RANGED
        );
    }
    wantsToHeal(allyList) {
        return this.AP >= 1 && this.MP >= 1 && this.getAlliesToHeal(allyList).length > 0;
    }
    // Heal (p. 128): DC 15 Spell Check for 2 HP, 3 HP on a Success and +1 HP for each 5 above.
    // "Life" adds 1 HP
    castHeal(allyList) {
        var ally = this.getAlliesToHeal(allyList).reduce((lowest, current) =>
            current.getHP() < lowest.getHP() ? current : lowest
        );
        this.AP--;
        this.MP--;
        var numberRolled = rollDice({ dice: 20, advantage: 0 });
        var spellCheck =
            numberRolled + this.prime + this.CM - this.statusConditions[StatusConditions.EXHAUSTED];
        var amount = 2 + 1;
        if (spellCheck >= 15) {
            amount += 1 + Math.floor((spellCheck - 15) / 5);
        }
        if (numberRolled == 20) {
            amount += this.tier;
        }
        console.log(this.name + " heals " + ally.name + " by " + amount + " HP");
        ally.heal(amount);
    }
}

// Commander, p. 240-242
// Fights with a Longsword and a Shield. Every turn it commands an ally to attack with Advantage.
// Spending SP restores 1 HP to an ally once per turn (Inspiring Presence).
class Commander extends PlayerCharacter {
    constructor(stats) {
        super({
            ...stats,
            levelUpHP: martialLevelUpHP,
            levelUpSP: martialLevelUpSP,
            wearsHeavyArmor: true,
            mainAttack: {
                range: AttackRanges.MELEE,
                damage: 1,
                damageType: DamageTypes.SLASHING
            }
        });
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        var startingSP = this.SP;
        if (this.wantsToCommand({ enemyList, allyList })) {
            this.command({ enemyList, allyList });
        }
        this.attackWithEverything(enemyList);
        if (this.SP < startingSP) {
            this.inspire(allyList);
        }
    }

    // Allies with a target in reach. Monsters can't be commanded, because they have no main attack
    getAlliesToCommand({ enemyList, allyList }) {
        return this.getStandingAllies(allyList).filter(
            (ally) => ally instanceof PlayerCharacter && ally.determineTarget(enemyList) !== false
        );
    }
    wantsToCommand({ enemyList, allyList }) {
        return (
            this.AP >= 1 &&
            this.SP >= 1 &&
            this.getAlliesToCommand({ enemyList, allyList }).length > 0
        );
    }
    command({ enemyList, allyList }) {
        var ally = pickRandom(this.getAlliesToCommand({ enemyList, allyList }));
        console.log(this.name + " commands " + ally.name + " to attack");
        this.AP--;
        this.SP--;
        ally.useCommandedAttack(enemyList);
    }

    // Helps the one with the lowest HP, including itself
    inspire(allyList) {
        var wounded = allyList.filter(
            (ally) =>
                !ally.isDead() &&
                ally.getHP() < ally.maxHP &&
                this.getDistanceTo(ally) <= AttackRanges.RANGED
        );
        if (wounded.length > 0) {
            wounded
                .reduce((lowest, current) => (current.getHP() < lowest.getHP() ? current : lowest))
                .heal(1);
        }
    }
}

// Druid, p. 244-247
// Uses Wild Form (3 HP and 2 more from "Healthy") as protection and takes a new one when it is
// gone. Keeps casting Frost Bolt while transformed.
class Druid extends PlayerCharacter {
    constructor(stats) {
        super({
            ...wandAndDagger,
            ...stats,
            levelUpHP: spellcasterLevelUpHP,
            // The first Wild Form in each Combat costs 1 MP less
            levelUpMP: withStartingBonus(spellcasterLevelUpMP, 1),
            mainAttack: getBolt(DamageTypes.COLD)
        });
        this.wildFormHP = 0;
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToTransform()) {
            this.transform();
        }
        this.attackWithEverything(enemyList);
    }

    isInWildForm() {
        return this.wildFormHP > 0;
    }
    wantsToTransform() {
        return !this.isInWildForm() && this.AP >= 2 && this.MP >= 1;
    }
    transform() {
        console.log(this.name + " takes a Wild Form");
        this.AP--;
        this.MP--;
        this.wildFormHP = 5;
    }

    // Damage that exceeds the HP of the Wild Form carries over
    takeDamage({ damageAmount, damageType }) {
        var absorbed = Math.min(this.wildFormHP, damageAmount);
        if (absorbed > 0) {
            this.wildFormHP -= absorbed;
            console.log(this.name + "'s Wild Form absorbs " + absorbed + " damage");
        }
        super.takeDamage({ damageAmount: damageAmount - absorbed, damageType: damageType });
    }

    // Getter
    // Both Defenses are replaced while transformed
    getPD() {
        return this.isInWildForm() ? 8 + this.CM + this.prime : super.getPD();
    }
    getAD() {
        return this.isInWildForm() ? 8 + this.CM + this.prime : super.getAD();
    }
}

// Hunter, p. 249-251
// Marks its target and attacks it with a Greatbow. Attacks against the marked target have
// Advantage and Heavy Hits add a d8 to the next attack against it.
class Hunter extends PlayerCharacter {
    constructor(stats) {
        super({
            ...stats,
            levelUpHP: martialLevelUpHP,
            levelUpSP: martialLevelUpSP,
            mainAttack: {
                range: AttackRanges.LONG_RANGED,
                damage: 2,
                damageType: DamageTypes.PIERCING
            }
        });
        this.markedTarget = false;
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToMark(enemyList)) {
            this.mark(enemyList);
        }
        this.shoot(enemyList);
    }

    wantsToMark(enemyList) {
        var target = this.determineTarget(enemyList);
        return this.AP >= 2 && target !== false && target !== this.markedTarget;
    }
    mark(enemyList) {
        this.AP--;
        this.markedTarget = this.determineTarget(enemyList);
        console.log(this.name + " marks " + this.markedTarget.name);
    }
    shoot(enemyList) {
        var isMarked =
            this.markedTarget !== false && this.determineTarget(enemyList) === this.markedTarget;
        var result = this.attackWithEverything(enemyList, { bonusAdvantage: isMarked ? 1 : 0 });
        if (isMarked && (result.isHeavy || result.isCritical)) {
            result.target.dieForAttackers = 8;
        }
    }
}

// Monk, p. 255-257, in Bear Stance (+1 damage on Heavy Hits)
// Attacks with its fists and spends its SP on Flurry of Blows for a second attack.
class Monk extends PlayerCharacter {
    constructor(stats) {
        super({
            ...stats,
            levelUpHP: martialLevelUpHP,
            levelUpSP: martialLevelUpSP,
            // Impact and Bear Stance each add 1 damage on Heavy Hits
            mainAttack: {
                range: AttackRanges.MELEE,
                damage: 1,
                damageType: DamageTypes.BLUDGEONING,
                heavyDamage: 2
            }
        });
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        var result = this.attackWithEverything(enemyList);
        if (result !== false && this.wantsToFlurry(enemyList)) {
            this.flurry(enemyList);
        }
    }

    // SP is saved for Flurry of Blows
    getSpendableSP() {
        return 0;
    }
    wantsToFlurry(enemyList) {
        return this.SP >= 1 && this.determineTarget(enemyList) !== false;
    }
    // Dual Wielding gives Advantage, which makes up for the Multiple Check Penalty
    flurry(enemyList) {
        this.SP--;
        this.useMainAttack({ target: this.determineTarget(enemyList), bonusAdvantage: 1 });
    }
}

// Rogue, p. 259-261
// Fights with a Short Sword and a Dagger. The first attack tries to stun the target (Debilitating
// Strike), the second one uses everything that is left.
class Rogue extends PlayerCharacter {
    constructor(stats) {
        super({
            ...stats,
            levelUpHP: martialLevelUpHP,
            levelUpSP: martialLevelUpSP,
            mainAttack: {
                range: AttackRanges.MELEE,
                damage: 1,
                damageType: DamageTypes.SLASHING
            }
        });
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToStun()) {
            this.debilitatingStrike(enemyList);
            // Dual Wielding gives Advantage, which makes up for the Multiple Check Penalty
            this.attackWithEverything(enemyList, { bonusAdvantage: 1 });
        } else {
            this.attackWithEverything(enemyList);
        }
    }

    wantsToStun() {
        return this.AP >= 3;
    }
    // Stunned until the start of its next turn, which costs the target 1 AP
    debilitatingStrike(enemyList) {
        var target = this.approachTarget(enemyList);
        if (target === false) {
            return;
        }
        // 1 AP for the attack and 1 AP for the Enhancement
        this.AP -= 2;
        this.useMainAttack({ target: target });
        if (
            target.getHP() > 0 &&
            this.forceSave({ target: target, attributes: MIGHT_OR_AGILITY, effect: "stun" }) > 0
        ) {
            console.log(target.name + " is stunned");
            target.AP = Math.max(0, target.AP - 1);
        }
    }

    // Getter
    // Cheap Shot: +1 damage against targets that have a Condition or are Flanked.
    // A target counts as Flanked when another ally is next to it.
    getMainDamage(target) {
        var hasCondition = Object.values(target.statusConditions).some((stacks) => stacks > 0);
        var isFlanked = getAllyArrayFor(this).some(
            (ally) =>
                ally !== this &&
                ally.getHP() > 0 &&
                ally.getDistanceTo(target) <= AttackRanges.MELEE
        );
        return super.getMainDamage(target) + (hasCondition || isFlanked ? 1 : 0);
    }
}

// Sorcerer, p. 263-265
// Starts with Overload Magic (+5 to hit, but Disadvantage on Saves) and casts Lightning Bolt.
class Sorcerer extends PlayerCharacter {
    constructor(stats) {
        super({
            ...wandAndDagger,
            // "Living Focus" gives another +1
            attackBonus: 2,
            ...stats,
            levelUpHP: spellcasterLevelUpHP,
            // "Innate Power" gives +1 MP
            levelUpMP: withStartingBonus(spellcasterLevelUpMP, 1),
            mainAttack: getBolt(DamageTypes.LIGHTNING)
        });
        this.canOverload = true;
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToOverload()) {
            this.overload();
        }
        this.attackWithEverything(enemyList);
    }

    // Once per Combat
    wantsToOverload() {
        return this.canOverload && this.AP >= 2;
    }
    overload() {
        console.log(this.name + " overloads its magic");
        this.AP--;
        this.canOverload = false;
        this.startFeature();
    }

    // Getter
    getAttackBonus() {
        return super.getAttackBonus() + (this.isFeatureActive() ? 5 : 0);
    }
    getSaveAdvantage(attribute) {
        return super.getSaveAdvantage(attribute) - (this.isFeatureActive() ? 1 : 0);
    }
}

// Spellblade, p. 267-270, with the Disciplines Magus (+1 MP) and Warrior (Heavy Armor and +1 HP)
// Fights with a Greatsword. Every attack is a Spellstrike, which adds a Fire Bolt for free. The
// damage of both is treated as one attack.
class Spellblade extends PlayerCharacter {
    constructor(stats) {
        super({
            ...stats,
            levelUpHP: withStartingBonus([8, 1, 1, 1, 2, 1, 1, 1, 2, 1], 1),
            levelUpSP: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
            levelUpMP: withStartingBonus([3, 0, 3, 0, 0, 0, 3, 0, 0, 3], 1),
            wearsHeavyArmor: true,
            mainAttack: {
                range: AttackRanges.MELEE,
                damage: 2,
                damageType: DamageTypes.SLASHING
            }
        });
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Spellstrike with 1 damage from the Fire Bolt
        this.attackWithEverything(enemyList, { bonusDamage: 1 });
    }
}

// Warlock, p. 274-277, with a Pact Spell
// Casts Psi Bolt as its Pact Spell, which always has Advantage. Uses Desperate Bargain when it is
// Bloodied: it regains 5 HP and becomes Doomed, which reduces its current and maximum HP by 1.
class Warlock extends PlayerCharacter {
    constructor(stats) {
        super({
            ...wandAndDagger,
            ...stats,
            // "Patron's Resilience" gives +1 HP
            levelUpHP: withStartingBonus(spellcasterLevelUpHP, 1),
            levelUpMP: spellcasterLevelUpMP,
            mainAttack: getBolt(DamageTypes.PSYCHIC)
        });
        this.canBargain = true;
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        //
        this.attackWithEverything(enemyList, { bonusAdvantage: 1 });
    }

    takeDamage({ damageAmount, damageType }) {
        super.takeDamage({ damageAmount, damageType });
        //
        if (this.canBargain && !this.isDead() && this.getHP() <= Math.floor(this.maxHP / 2)) {
            console.log(this.name + " makes a Desperate Bargain");
            this.canBargain = false;
            this.heal(5);
            this.HP--;
            this.maxHP--;
        }
    }
}

// Wizard, p. 280-282
// Starts with an Arcane Sigil, which gives Advantage on all of its spells, and casts Fire Bolt.
class Wizard extends PlayerCharacter {
    constructor(stats) {
        super({
            ...wandAndDagger,
            ...stats,
            levelUpHP: spellcasterLevelUpHP,
            // The first Arcane Sigil and the first "Signature School" spell in each Combat cost
            // 1 MP less
            levelUpMP: withStartingBonus(spellcasterLevelUpMP, 2),
            mainAttack: getBolt(DamageTypes.FIRE)
        });
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToDrawSigil()) {
            this.drawSigil();
        }
        this.attackWithEverything(enemyList, { bonusAdvantage: this.isFeatureActive() ? 1 : 0 });
    }

    wantsToDrawSigil() {
        return !this.isFeatureActive() && this.AP >= 2 && this.MP >= 1;
    }
    drawSigil() {
        console.log(this.name + " draws an Arcane Sigil");
        this.AP--;
        this.MP--;
        this.startFeature();
    }
}
