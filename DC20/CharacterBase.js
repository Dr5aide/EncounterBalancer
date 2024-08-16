class Character {
    // Constructor function to initialize the properties of the class
    constructor({ name, MIG, AGI, CHA, INT, Lvl, AP, SP, MP, baseHP, physicalArmor, mysticalArmor, physicalSaveBonus, mentalSaveBonus, master }) {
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
        this.SP = SP;
        this.MP = MP;

        this.HP = baseHP + this.MIG + this.Lvl;
        this.physicalArmor = physicalArmor;
        this.mysticalArmor = mysticalArmor;

        this.PD = 8 + this.CM + this.AGI + this.physicalArmor;
        this.MD = 8 + this.CM + this.CHA + this.INT + this.mysticalArmor;

        this.physicalSaveBonus = physicalSaveBonus;
        this.mentalSaveBonus = mentalSaveBonus;

        this.multiAttackPenalty = 0;
        this.isProne = false;
        this.isImpaired = false;
        this.isDazed = false;
        this.isExposed = false;
        this.bleeding = 0;
        this.isGrappling = false;

        this.master = master;
        this.slaves = [];
        if (this.master != false) { this.master.slaves.push(this); }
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
        //
        if (this.wantsToStandUp()) { this.standUp() };
    }
    countDown() {
        if (this.bleeding > 0) {
            this.takeDamage({ damageAmount: this.bleeding, damageType: DamageTypes.BLEED });
        }
    }

    resetAfterTurn() {
        this.AP = 4;
        this.multiAttackPenalty = 0;
    }

    takeDamage({ damageAmount, damageType }) {
        if (this.getHP() <= 0) {
            return;
        }
        //
        this.HP -= damageAmount;
        console.log(this.name + " has taken " + damageAmount + " " + damageType + " damage (now " + this.getHP() + " HP)");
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
        return (this.isProne && this.AP > 0);
    }
    standUp() {
        console.log(this.name + " stands up");
        this.AP--;
        this.isProne = false;
    }

    // Getter
    getPD() {
        var PD = this.PD;
        if (this.isExposed) {
            // -5 to simulate Advantage
            PD -= 5;
            this.isExposed = false;
        }
        //
        return PD;
    }
    getMD() {
        var MD = this.MD;
        if (this.isExposed) {
            // -5 to simulate Advantage
            MD -= 5;
            this.isExposed = false;
        }
        //
        return MD;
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
        if (target.isProne && isMelee) {
            advantage++;
        }
        if (target.isProne && !isMelee) {
            advantage--;
        }
        if (this.isProne && isMelee) {
            advantage--;
        }
        var numberThrown = this.rollFlatAttackCheck({ advantage: advantage })
        //
        var attackCheck = numberThrown - this.multiAttackPenalty;
        //
        this.multiAttackPenalty += 5;
        return attackCheck
    }
    rollFlatAttackCheck({ advantage }) {
        var numberRolled = rollDice({ dice: 20, advantage: advantage });
        var attackCheck = numberRolled + this.prime + this.CM;
        return attackCheck;
    }
    rollPhysicalSave() {
        var advantage = 0;
        if (this.isImpaired) {
            advantage--;
            this.isImpaired = false;
        }
        //
        var numberRolled = rollDice({ dice: 20, advantage: advantage });
        console.log("Number rolled for physical save: " + numberRolled);
        var saveModifier = 0;
        if (this.MIG > this.AGI) {
            saveModifier = this.MIG;
        }
        else {
            saveModifier = this.AGI;
        }
        console.log("Save modifier: " + saveModifier);
        console.log("physicalSaveBonus: " + this.physicalSaveBonus);
        var save = numberRolled + saveModifier + this.physicalSaveBonus;
        return save;
    }
    rollMentalSave() {
        var advantage = 0;
        if (this.isDazed) {
            advantage--;
            this.isDazed = false;
        }
        //
        var numberRolled = rollDice({ dice: 20, advantage: advantage });
        var saveModifier = 0;
        if (this.CHA > this.INT) {
            saveModifier = this.CHA;
        }
        else {
            saveModifier = this.INT;
        }
        var save = numberRolled + saveModifier + this.mentalSaveBonus;
        return save;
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
        for (let i = 0; i > advantage - 1; i--) {
            var randomNumber = Math.random();
            numberSRolled[i] = Math.ceil(randomNumber * dice);
        }
        numberRolled = Math.min(...numberSRolled);
    }
    return numberRolled;
}