// Just fold the classes in that you don't need for reference
class Barbarian extends MartialCharacter {
    constructor({
        name,
        MIG,
        AGI,
        CHA,
        INT,
        Lvl,
        precisionArmor,
        areaArmor,
        physicalSaveBonus,
        mentalSaveBonus,
        master
    }) {
        var baseHP = 8;
        var levelUpHP = 2;
        var levelUpSP = [2, 0, 1, 0, 0, 0, 1, 0, 1, 1];
        super({
            name,
            MIG,
            AGI,
            CHA,
            INT,
            Lvl,
            levelUpSP,
            baseHP,
            levelUpHP,
            precisionArmor,
            areaArmor,
            physicalSaveBonus,
            mentalSaveBonus,
            master
        });
        this.rageCounter = 0;
        this.rageResistances = [
            DamageTypes.BLUDGEONING,
            DamageTypes.PIERCING,
            DamageTypes.SLASHING
        ];
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToRage()) {
            this.rage();
        }
        if (this.wantsToBigBonk()) {
            this.bigBonk(enemyList);
        }
    }
    countDown() {
        super.countDown();
        this.rageCounter--;
    }

    takeDamage({ damageAmount, damageType }) {
        if (this.rageCounter > 0) {
            if (this.rageResistances.includes(damageType)) {
                damageAmount = Math.ceil(damageAmount / 2);
            }
        }
        //
        super.takeDamage({ damageAmount, damageType });
    }

    wantsToRage() {
        return this.rageCounter <= 0 && this.AP >= 1 && this.SP >= 1;
    }
    rage() {
        this.AP--;
        this.SP--;
        this.rageCounter = 5;
    }

    wantsToBigBonk() {
        return this.AP >= 1;
    }
    bigBonk(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        //
        var powerAttackStacks = Math.floor(this.AP) - 1;
        // Rage bonus damage
        if (this.rageCounter > 0) {
            powerAttackStacks++;
        }
        this.AP = 0;
        // roll for hit
        var attackCheck = this.rollAttackCheckAgainst({ target: target, isMelee: true });
        console.log(this.name + " attacks with " + attackCheck);
        // read PD only once per attack, because getPD() consumes EXPOSED
        var targetPD = target.getPD();
        if (attackCheck >= targetPD) {
            // heavy, brutal etc.
            powerAttackStacks += Math.floor((attackCheck - targetPD) / 5);
            //deal damage
            var damageAmount = 2 + powerAttackStacks;
            var damageType = DamageTypes.SLASHING;
            target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
        } else {
            console.log("Miss");
        }
    }

    // Getter
    getPD() {
        var returnPD = super.getPD();
        if (this.rageCounter > 0) {
            returnPD -= 5;
        }
        return returnPD;
    }
}
