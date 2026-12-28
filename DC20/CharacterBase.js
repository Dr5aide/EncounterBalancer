// Rules are based on the DC20 Core Rules Beta 0.11. Page numbers refer to that document.
class Character {
    // Constructor function to initialize the properties of the class
    constructor({
        name,
        MIG,
        AGI,
        CHA,
        INT,
        Lvl,
        AP,
        SP,
        MP,
        baseHP,
        precisionArmor,
        areaArmor,
        saveBonuses = {},
        stealthBonus = 0,
        awarenessBonus = 0,
        hasSurprisedImmunity = false,
        master
    }) {
        // Properties (variables)
        this.name = name;

        this.MIG = MIG;
        this.AGI = AGI;
        this.CHA = CHA;
        this.INT = INT;
        this.prime = Math.max(...[this.MIG, this.AGI, this.CHA, this.INT]);

        this.Lvl = Lvl;
        this.CM = Math.ceil(Lvl / 2);
        this.tier = getTier(Lvl);

        this.AP = AP;
        this.maxAP = AP;
        this.SP = SP;
        this.maxSP = SP;
        this.MP = MP;

        this.HP = baseHP + this.MIG;
        this.maxHP = this.HP;
        this.precisionArmor = precisionArmor;
        this.areaArmor = areaArmor;

        this.PD = 8 + this.CM + this.AGI + this.INT + this.precisionArmor;
        this.AD = 8 + this.CM + this.MIG + this.CHA + this.areaArmor;

        // Bonuses bought with Save Points (p. 28), e.g. { MIG: 1, AGI: 2 }
        this.saveBonuses = saveBonuses;
        // Bonuses from Skill Mastery (+2 per level), added on top of the attribute
        this.stealthBonus = stealthBonus;
        this.awarenessBonus = awarenessBonus;
        this.hasSurprisedImmunity = hasSurprisedImmunity;

        // Attack Checks made this turn, for the Multiple Check Penalty (p. 31)
        this.attackChecksThisTurn = 0;
        this.statusConditions = getInitializedStatusConditionsList();
        // Part of EXPOSED that was caused by an own Critical Failure and only lasts 1 Round
        this.exposedByCriticalFailure = 0;
        this.grappledTarget = false;
        // Spaces this character was pushed away and has to walk back before attacking
        this.pushedSpaces = 0;

        // Whether this character dropped to 0 HP at any point of the fight, even if it recovered
        this.wasKnockedOut = false;
        // Only PCs have Death's Door, everyone else dies at 0 HP (p. 35-36)
        this.hasDeathsDoor = false;

        this.master = master;
        this.slaves = [];
        if (this.master != false) {
            this.master.slaves.push(this);
        }
    }

    // Methods
    takeTurn({ enemyList, allyList }) {
        // Slaves take turn
        for (let i = 0; i < this.slaves.length; i++) {
            this.slaves[i].takeTurn({ enemyList, allyList });
            this.slaves[i].resetAfterTurn();
        }
        // return when defeated
        if (this.isDead()) {
            return false;
        }
        //
        console.log(this.name + " takes turn");
        this.startTurn();
        // return when killed by an ongoing effect (e.g. bleeding) or unable to act
        if (this.isDead() || this.statusConditions[StatusConditions.UNCONSCIOUS]) {
            return false;
        }
        //
        if (this.wantsToStandUp()) {
            this.standUp();
        }
        if (this.pushedSpaces > 0) {
            this.returnToMelee();
        }
    }
    startTurn() {
        // Being Exposed by an own Critical Failure ends after 1 Round (p. 32)
        this.statusConditions[StatusConditions.EXPOSED] -= this.exposedByCriticalFailure;
        this.exposedByCriticalFailure = 0;
        //
        if (this.statusConditions[StatusConditions.BLEEDING] > 0) {
            this.takeDamage({
                damageAmount: this.statusConditions[StatusConditions.BLEEDING],
                damageType: DamageTypes.TRUE
            });
        }
        if (this.isOnDeathsDoor()) {
            this.rollDeathSave();
        }
    }

    resetAfterTurn() {
        this.statusConditions[StatusConditions.SURPRISED] = 0;
        this.AP = this.getMaxAP();
        // Half of the maximum SP is regained at the end of each turn (p. 43)
        this.SP = Math.min(this.maxSP, this.SP + Math.ceil(this.maxSP / 2));
        this.attackChecksThisTurn = 0;
    }

    becomeSurprised() {
        this.statusConditions[StatusConditions.SURPRISED] = 1;
        this.AP = this.getMaxAP();
    }

    takeDamage({ damageAmount, damageType }) {
        if (this.isDead()) {
            return;
        }
        //
        var wasStanding = this.getHP() > 0;
        this.HP -= damageAmount;
        console.log(
            this.name +
                " has taken " +
                damageAmount +
                " " +
                damageType +
                " damage (now " +
                this.getHP() +
                " HP)"
        );
        if (wasStanding && this.getHP() <= 0) {
            this.wasKnockedOut = true;
            this.releaseGrapplers();
            if (this.isOnDeathsDoor()) {
                this.enterDeathsDoor();
            }
        }
        if (this.isDead()) {
            console.log(this.name + " dies");
            this.grappledTarget = false;
        }
    }
    heal(amount) {
        this.HP = Math.min(this.maxHP, this.HP + amount);
        if (this.HP > 0) {
            this.statusConditions[StatusConditions.UNCONSCIOUS] = 0;
        }
    }
    // Grapples on this character end when it goes down
    releaseGrapplers() {
        var enemyArray = getEnemyArrayFor(this);
        for (let i = 0; i < enemyArray.length; i++) {
            if (enemyArray[i].grappledTarget === this) {
                enemyArray[i].grappledTarget = false;
            }
        }
    }

    // Death's Door (p. 35-36)
    getDeathThreshold() {
        return this.hasDeathsDoor ? -(this.prime + this.CM) : 0;
    }
    isDead() {
        return this.getHP() <= this.getDeathThreshold();
    }
    isOnDeathsDoor() {
        return this.getHP() <= 0 && !this.isDead();
    }
    enterDeathsDoor() {
        console.log(this.name + " is on Death's Door");
        this.statusConditions[StatusConditions.EXHAUSTED]++;
        this.AP = Math.max(0, this.AP - 3);
    }
    rollDeathSave() {
        var numberRolled = rollDice({ dice: 20, advantage: 0 });
        // Combat Mastery isn't added to Death Saves
        var save = numberRolled - this.statusConditions[StatusConditions.EXHAUSTED];
        console.log(this.name + " rolls a Death Save: " + save);
        if (numberRolled == 20) {
            this.heal(1 - this.getHP());
        } else if (numberRolled == 1) {
            this.statusConditions[StatusConditions.BLEEDING] += 2;
            this.statusConditions[StatusConditions.UNCONSCIOUS] = 1;
            this.grappledTarget = false;
        } else if (save >= 15) {
            this.heal(1);
        } else if (save <= 5) {
            this.statusConditions[StatusConditions.BLEEDING] += 2;
        } else if (save < 10) {
            this.statusConditions[StatusConditions.BLEEDING] += 1;
        }
    }

    // Targets the first standing character. Characters on Death's Door are only attacked,
    // when nobody else is left.
    determineTarget(characterArray) {
        var standing = characterArray.find((character) => character.getHP() > 0);
        if (standing) {
            return standing;
        }
        return characterArray.find((character) => !character.isDead()) || false;
    }

    wantsToStandUp() {
        return this.statusConditions[StatusConditions.PRONE] && this.AP >= 1;
    }
    // Standing up costs 2 Spaces of movement (p. 163), so it takes a Move Action
    standUp() {
        console.log(this.name + " stands up");
        this.AP--;
        this.statusConditions[StatusConditions.PRONE] = 0;
    }

    push(spaces) {
        console.log(this.name + " is pushed " + spaces + " Space(s)");
        this.pushedSpaces += spaces;
    }
    // Getting back into melee range takes a Move Action
    returnToMelee() {
        if (this.AP < 1) {
            return;
        }
        console.log(this.name + " moves back into melee range");
        this.AP--;
        this.pushedSpaces = 0;
    }

    // Getter
    getPD() {
        return this.PD;
    }
    getAD() {
        return this.AD;
    }
    getHP() {
        return this.HP;
    }
    getMaxAP() {
        var maxAP = this.maxAP;
        if (this.isOnDeathsDoor()) {
            maxAP -= 3;
        }
        if (this.statusConditions[StatusConditions.SURPRISED]) {
            maxAP -= 2;
        }
        return Math.max(0, maxAP);
    }
    getSaveDC() {
        return 10 + this.prime + this.CM - this.statusConditions[StatusConditions.EXHAUSTED];
    }
    getSaveModifier(attribute) {
        return this[attribute] + this.CM + (this.saveBonuses[attribute] || 0);
    }
    getStealthModifier() {
        return this.AGI + this.stealthBonus;
    }
    // Passive Skills are 10 + all bonuses (p. 27)
    getPassiveAwareness() {
        return 10 + this.prime + this.awarenessBonus;
    }
    // Advantage (or Disadvantage when negative) that attackers have because of a Feature
    getAdvantageForAttackers() {
        return 0;
    }
    // Advantage (or Disadvantage when negative) on Saves because of a Feature
    getSaveAdvantage(attribute) {
        return 0;
    }

    // rolls
    rollStealth() {
        return rollDice({ dice: 20, advantage: 0 }) + this.getStealthModifier();
    }
    // Makes an Attack against PD and deals damage on a Hit.
    // Returns whether it hit and whether it was at least a Heavy Hit.
    attack({ target, isMelee, damage, damageType, verb = "attacks" }) {
        var advantage = this.getAttackAdvantageAgainst({ target, isMelee });
        this.attackChecksThisTurn++;
        // EXPOSED ends after an Attack was made against the target
        target.statusConditions[StatusConditions.EXPOSED] = 0;
        target.exposedByCriticalFailure = 0;
        //
        var numberRolled = rollDice({ dice: 20, advantage: advantage });
        var attackCheck =
            numberRolled +
            this.prime +
            this.CM -
            this.statusConditions[StatusConditions.EXHAUSTED];
        console.log(this.name + " " + verb + " " + target.name + " with " + attackCheck);
        // Attacks within 1 Space against Unconscious targets automatically are Critical Hits
        var isCritical =
            numberRolled == 20 ||
            (isMelee && target.statusConditions[StatusConditions.UNCONSCIOUS] > 0);
        if (numberRolled == 1) {
            console.log("Critical Failure, " + this.name + " is Exposed");
            this.statusConditions[StatusConditions.EXPOSED]++;
            this.exposedByCriticalFailure++;
            isCritical = false;
        }
        //
        var margin = attackCheck - target.getPD();
        if (numberRolled == 1 || (margin < 0 && !isCritical)) {
            console.log("Miss");
            return { isHit: false, isHeavy: false };
        }
        // Heavy, Brutal and Critical Hits each deal +Tier damage (p. 38)
        var isHeavy = margin >= 5;
        var damageAmount = damage;
        if (isHeavy) {
            damageAmount += this.tier;
        }
        if (margin >= 10) {
            damageAmount += this.tier;
        }
        if (isCritical) {
            damageAmount += this.tier;
        }
        target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
        return { isHit: true, isHeavy: isHeavy };
    }
    getAttackAdvantageAgainst({ target, isMelee }) {
        var advantage = target.getAdvantageForAttackers();
        advantage += target.statusConditions[StatusConditions.EXPOSED];
        // Multiple Check Penalty: stacking Disadvantage (p. 31)
        advantage -= this.attackChecksThisTurn;
        if (target.statusConditions[StatusConditions.PRONE]) {
            advantage += isMelee ? 1 : -1;
        }
        if (this.statusConditions[StatusConditions.PRONE]) {
            advantage--;
        }
        return advantage;
    }

    // Forces the target to make a Save against this character's Save DC. The target picks its best
    // attribute out of the given ones. In a Dynamic Attack Save (p. 29) the Save is made
    // regardless of whether the Attack hits.
    // Returns by how much the Save failed (at least 1), or 0 when it succeeded.
    forceSave({ target, attributes, effect }) {
        var result = target.rollSave(attributes);
        var saveDC = this.getSaveDC();
        console.log(
            this.name + " tries to " + effect + " with DC of " + saveDC + " against a save of " + result.save
        );
        if (result.numberRolled == 20) {
            return 0;
        }
        if (result.numberRolled == 1) {
            return Math.max(1, saveDC - result.save);
        }
        return Math.max(0, saveDC - result.save);
    }
    rollSave(attributes) {
        var attribute = attributes.reduce((best, current) =>
            this.getSaveModifier(current) > this.getSaveModifier(best) ? current : best
        );
        // Unconscious creatures automatically fail Might and Agility Saves (p. 178)
        if (
            this.statusConditions[StatusConditions.UNCONSCIOUS] &&
            (attribute == Attributes.MIGHT || attribute == Attributes.AGILITY)
        ) {
            return { numberRolled: 1, save: 0 };
        }
        var numberRolled = rollDice({ dice: 20, advantage: this.getSaveAdvantage(attribute) });
        return {
            numberRolled: numberRolled,
            save:
                numberRolled +
                this.getSaveModifier(attribute) -
                this.statusConditions[StatusConditions.EXHAUSTED]
        };
    }
}

class PlayerCharacter extends Character {
    // levelUpHP: HP gained on each level, starting with level 1
    constructor({ levelUpHP, ...stats }) {
        super({ ...stats, AP: 4, baseHP: sumUpToLevel(levelUpHP, stats.Lvl) });
    }
}

class MartialCharacter extends PlayerCharacter {
    // levelUpSP: SP gained on each level, starting with level 1
    constructor({ levelUpSP, ...stats }) {
        super({ ...stats, SP: sumUpToLevel(levelUpSP, stats.Lvl), MP: 0 });
    }
    // Stamina Spend Limit per Action (p. 43)
    getSpendableSP() {
        return Math.min(this.SP, this.CM);
    }
}

class SpellcasterCharacter extends PlayerCharacter {
    // levelUpMP: MP gained on each level, starting with level 1
    constructor({ levelUpMP, ...stats }) {
        super({ ...stats, SP: 0, MP: sumUpToLevel(levelUpMP, stats.Lvl) });
    }
}

class EnemyCharacter extends Character {}

function sumUpToLevel(valuesPerLevel, level) {
    return valuesPerLevel.slice(0, level).reduce((a, b) => a + b, 0);
}

// Tier (p. 38)
function getTier(level) {
    if (level >= 20) {
        return 5;
    }
    return Math.floor(level / 5) + 1;
}

// Rolls 1 additional die per Advantage (or Disadvantage when negative) and takes the best (or worst)
function rollDice({ dice, advantage }) {
    var numbersRolled = [];
    for (let i = 0; i < Math.abs(advantage) + 1; i++) {
        numbersRolled.push(Math.floor(Math.random() * dice) + 1);
    }
    return advantage < 0 ? Math.min(...numbersRolled) : Math.max(...numbersRolled);
}
