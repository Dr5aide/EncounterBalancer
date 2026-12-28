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
        levelUpHP,
        precisionArmor,
        areaArmor,
        physicalSaveBonus,
        mentalSaveBonus,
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

        this.AP = AP;
        this.maxAP = AP;
        this.SP = SP;
        this.MP = MP;

        this.HP = baseHP + this.MIG + (this.Lvl - 1) * levelUpHP;
        this.precisionArmor = precisionArmor;
        this.areaArmor = areaArmor;

        this.PD = 8 + this.CM + this.AGI + this.INT + this.precisionArmor;
        this.AD = 8 + this.CM + this.MIG + this.CHA + this.areaArmor;

        this.physicalSaveBonus = physicalSaveBonus;
        this.mentalSaveBonus = mentalSaveBonus;

        this.multiAttackPenalty = 0;
        this.statusConditions = getInitializedStatusConditionsList();
        this.isGrappling = false;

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
        if (this.getHP() <= 0) {
            return false;
        }
        //
        console.log(this.name + " takes turn");
        this.countDown();
        // return when defeated by an ongoing effect (e.g. bleeding)
        if (this.getHP() <= 0) {
            return false;
        }
        //
        if (this.wantsToStandUp()) {
            this.standUp();
        }
    }
    countDown() {
        if (this.statusConditions[StatusConditions.BLEEDING] > 0) {
            this.takeDamage({
                damageAmount: this.statusConditions[StatusConditions.BLEEDING],
                damageType: DamageTypes.BLEED
            });
        }
    }

    resetAfterTurn() {
        this.AP = this.maxAP;
        this.multiAttackPenalty = 0;
    }

    takeDamage({ damageAmount, damageType }) {
        if (this.getHP() <= 0) {
            return;
        }
        //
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
        // reseting isGrappling, when character is removed from combat
        if (this.getHP() <= 0) {
            var enemyArray = getEnemyArrayFor(this);
            for (let i = 0; i < enemyArray.length; i++) {
                enemyArray[i].isGrappling = false;
            }
        }
    }

    determineTarget(characterArray) {
        for (let i = 0; i < characterArray.length; i++) {
            if (characterArray[i].getHP() > 0) {
                return characterArray[i];
            }
        }
        return false;
    }

    wantsToStandUp() {
        return this.statusConditions[StatusConditions.PRONE] && this.AP > 0;
    }
    standUp() {
        console.log(this.name + " stands up");
        this.AP--;
        this.statusConditions[StatusConditions.PRONE] = 0;
    }

    // Getter
    getPD() {
        var PD = this.PD;
        if (this.statusConditions[StatusConditions.EXPOSED]) {
            // -5 to simulate Advantage
            PD -= 5;
            this.statusConditions[StatusConditions.EXPOSED] = 0;
        }
        //
        return PD;
    }
    getAD() {
        var AD = this.AD;
        if (this.statusConditions[StatusConditions.EXPOSED]) {
            // -5 to simulate Advantage
            AD -= 5;
            this.statusConditions[StatusConditions.EXPOSED] = 0;
        }
        //
        return AD;
    }
    getHP() {
        return this.HP;
    }
    getSaveDC() {
        return 10 + this.prime + this.CM;
    }

    // rolls
    rollAttackCheckAgainst({ target, isMelee }) {
        var advantage = 0;
        if (target.statusConditions[StatusConditions.PRONE] && isMelee) {
            advantage++;
        }
        if (target.statusConditions[StatusConditions.PRONE] && !isMelee) {
            advantage--;
        }
        if (this.statusConditions[StatusConditions.PRONE] && isMelee) {
            advantage--;
        }
        var numberThrown = this.rollFlatAttackCheck({ advantage: advantage });
        //
        var attackCheck = numberThrown - this.multiAttackPenalty;
        //
        this.multiAttackPenalty += 5;
        return attackCheck;
    }
    rollFlatAttackCheck({ advantage }) {
        var numberRolled = rollDice({ dice: 20, advantage: advantage });
        var attackCheck = numberRolled + this.prime + this.CM;
        return attackCheck;
    }
    rollPhysicalSave() {
        var advantage = 0;
        if (this.statusConditions[StatusConditions.IMPAIRED]) {
            advantage--;
            this.statusConditions[StatusConditions.IMPAIRED] = 0;
        }
        //
        var numberRolled = rollDice({ dice: 20, advantage: advantage });
        console.log("Number rolled for physical save: " + numberRolled);
        var saveModifier = 0;
        if (this.MIG > this.AGI) {
            saveModifier = this.MIG;
        } else {
            saveModifier = this.AGI;
        }
        console.log("Save modifier: " + saveModifier);
        console.log("physicalSaveBonus: " + this.physicalSaveBonus);
        var save = numberRolled + saveModifier + this.physicalSaveBonus;
        return save;
    }
    rollMentalSave() {
        var advantage = 0;
        if (this.statusConditions[StatusConditions.DAZED]) {
            advantage--;
            this.statusConditions[StatusConditions.DAZED] = 0;
        }
        //
        var numberRolled = rollDice({ dice: 20, advantage: advantage });
        var saveModifier = 0;
        if (this.CHA > this.INT) {
            saveModifier = this.CHA;
        } else {
            saveModifier = this.INT;
        }
        var save = numberRolled + saveModifier + this.mentalSaveBonus;
        return save;
    }
}

class PlayerCharacter extends Character {
    constructor({
        name,
        MIG,
        AGI,
        CHA,
        INT,
        Lvl,
        SP,
        MP,
        baseHP,
        levelUpHP,
        precisionArmor,
        areaArmor,
        physicalSaveBonus,
        mentalSaveBonus,
        master
    }) {
        var AP = 4;
        super({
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
            levelUpHP,
            precisionArmor,
            areaArmor,
            physicalSaveBonus,
            mentalSaveBonus,
            master
        });
    }
}

class MartialCharacter extends PlayerCharacter {
    constructor({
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
    }) {
        var SP = 1 + levelUpSP.slice(0, Lvl).reduce((a, b) => a + b, 0);
        var MP = 0;
        super({
            name,
            MIG,
            AGI,
            CHA,
            INT,
            Lvl,
            SP,
            MP,
            baseHP,
            levelUpHP,
            precisionArmor,
            areaArmor,
            physicalSaveBonus,
            mentalSaveBonus,
            master
        });
    }
}

class SpellcasterCharacter extends PlayerCharacter {
    constructor({
        name,
        MIG,
        AGI,
        CHA,
        INT,
        Lvl,
        levelUpMP,
        baseHP,
        levelUpHP,
        precisionArmor,
        areaArmor,
        physicalSaveBonus,
        mentalSaveBonus,
        master
    }) {
        var SP = 0;
        var MP = 6 + levelUpMP.slice(0, Lvl).reduce((a, b) => a + b, 0);
        super({
            name,
            MIG,
            AGI,
            CHA,
            INT,
            Lvl,
            SP,
            MP,
            baseHP,
            levelUpHP,
            precisionArmor,
            areaArmor,
            physicalSaveBonus,
            mentalSaveBonus,
            master
        });
    }
}

class EnemyCharacter extends Character {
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
        physicalSaveBonus,
        mentalSaveBonus,
        master
    }) {
        var levelUpHP = 0;
        super({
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
            levelUpHP,
            precisionArmor,
            areaArmor,
            physicalSaveBonus,
            mentalSaveBonus,
            master
        });
    }
}

function rollDice({ dice, advantage }) {
    var numberRolled;
    // normal
    if (advantage == 0) {
        var randomNumber = Math.random();
        numberRolled = Math.ceil(randomNumber * dice);
    }
    // with advantage
    if (advantage > 0) {
        var numberSRolled = [];
        for (let i = 0; i < advantage + 1; i++) {
            var randomNumber = Math.random();
            numberSRolled[i] = Math.ceil(randomNumber * dice);
        }
        numberRolled = Math.max(...numberSRolled);
    }
    // with disadvantage
    if (advantage < 0) {
        var numberSRolled = [];
        for (let i = 0; i < Math.abs(advantage) + 1; i++) {
            var randomNumber = Math.random();
            numberSRolled[i] = Math.ceil(randomNumber * dice);
        }
        numberRolled = Math.min(...numberSRolled);
    }
    return numberRolled;
}
