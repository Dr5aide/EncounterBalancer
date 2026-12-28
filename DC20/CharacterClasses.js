// Just fold the classes in that you don't need for reference
// Berserker (called Barbarian before Beta 0.11), p. 226-228
// Talents, Ancestry Traits and Subclasses aren't included.
class Berserker extends MartialCharacter {
    constructor(stats) {
        // Class table plus "Burly" (+3 HP on level 1, +1 HP on level 5)
        var levelUpHP = [9 + 3, 1, 2, 1, 2 + 1, 1, 2, 1, 2, 2];
        var levelUpSP = [2, 0, 1, 0, 1, 0, 1, 0, 1, 1];
        super({ ...stats, levelUpHP, levelUpSP });
        this.rageCounter = 0;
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
        if (this.wantsToBigBonk()) {
            this.bigBonk(enemyList);
        }
    }
    startTurn() {
        super.startTurn();
        this.rageCounter--;
        if (this.statusConditions[StatusConditions.UNCONSCIOUS]) {
            this.rageCounter = 0;
        }
    }
    resetAfterTurn() {
        super.resetAfterTurn();
        this.hasCharged = false;
    }
    isRaging() {
        return this.rageCounter > 0;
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
    // Lasts 1 minute, which is 5 Rounds
    rage() {
        this.AP--;
        this.SP--;
        this.rageCounter = 5;
    }

    wantsToBigBonk() {
        return this.AP >= 1;
    }
    // One attack with a Greataxe. Everything left is spent on the Damage Enhancement (p. 51)
    bigBonk(enemyList) {
        var target = this.approachTarget(enemyList);
        if (target === false) {
            return;
        }
        //
        var bonusDamage = this.AP - 1;
        this.AP = 0;
        // SP can be spent in place of AP on Enhancements
        var spentSP = this.getSpendableSP();
        this.SP -= spentSP;
        bonusDamage += spentSP;
        // Rage bonus damage
        if (this.isRaging()) {
            bonusDamage++;
        }
        this.attack({
            target: target,
            range: AttackRanges.MELEE,
            damage: 2 + bonusDamage,
            damageType: DamageTypes.SLASHING
        });
    }

    // Getter
    getPD() {
        return super.getPD() - (this.isRaging() ? 5 : 0);
    }
    getAD() {
        return super.getAD() - (this.isRaging() ? 5 : 0);
    }
    getSaveAdvantage(attribute) {
        var isPhysical = attribute == Attributes.MIGHT || attribute == Attributes.AGILITY;
        return this.isRaging() && isPhysical ? 1 : 0;
    }
}
