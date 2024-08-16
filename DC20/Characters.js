// Just fold the classes in that you don't need for reference
class Barbarian extends Character {
    constructor({ name, MIG, AGI, CHA, INT, Lvl, AP, SP, MP, baseHP, physicalArmor, mysticalArmor, physicalSaveBonus, mentalSaveBonus, master }) {
        super({ name, MIG, AGI, CHA, INT, Lvl, AP, SP, MP, baseHP, physicalArmor, mysticalArmor, physicalSaveBonus, mentalSaveBonus, master })
        this.rageCounter = 0;
        this.rageResistances = [DamageTypes.BLUDGEONING, DamageTypes.PIERCING, DamageTypes.SLASHING];
    }
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToRage()) { this.rage() };
        if (this.wantsToBigBonk()) { this.bigBonk(enemyList) };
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
        return (this.rageCounter <= 0 && this.AP >= 1 && this.SP >= 1);
    }
    rage() {
        this.AP--;
        this.SP--;
        this.rageCounter = 5;
    }

    wantsToBigBonk() {
        return (this.AP >= 1);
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
        if (attackCheck >= target.getPD()) {
            // heavy, brutal etc.
            powerAttackStacks += Math.floor((attackCheck - target.getPD()) / 5);
            //deal damage
            var damageAmount = 2 + powerAttackStacks;
            var damageType = DamageTypes.SLASHING;
            target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
        }
        else {
            console.log("Miss");
        }
    }

    // Getter
    getPD() {
        if (this.rageCounter > 0) {
            return this.PD - 5;
        }
        return this.PD;
    }
}

// Wolf from: https://www.youtube.com/watch?v=b66lW2Mw-ug&t=902s with +2 AP for prone, because prone is scary shit
class Wolf extends Character {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToTearApart(enemyList)) { this.tearApart(enemyList) };
        if (this.wantsToTearApart(enemyList)) { this.tearApart(enemyList) };
        if (this.wantsToBiteOrClaw()) { this.biteOrClaw(enemyList) };
        if (this.wantsToTearApart(enemyList)) { this.tearApart(enemyList) };
        if (this.wantsToBiteOrClaw()) { this.biteOrClaw(enemyList) };
    }

    wantsToBiteOrClaw() {
        return (this.AP >= 1);
    }
    biteOrClaw(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        // Cost
        this.AP -= 1;
        // Prone Attack Enhancement
        var triesToProne = false;
        if (this.AP >= 2) {
            this.AP -= 2;
            triesToProne = true;
        }
        // roll for hit
        var attackCheck = this.rollAttackCheckAgainst({ target: target, isMelee: true });
        console.log(this.name + " attacks with " + attackCheck);
        if (attackCheck >= target.getPD()) {
            // heavy, brutal etc.
            var powerAttackStacks = Math.floor((attackCheck - target.getPD()) / 5);
            //deal damage
            var damageAmount = 1 + powerAttackStacks;
            var damageType = DamageTypes.SLASHING;
            target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
            // Prone Attack Enhancement
            if (triesToProne) {
                var save = target.rollPhysicalSave();
                console.log(this.name + " tries to prone with DC of " + this.getSaveDC() + " against a save of " + save);
                if (save < this.getSaveDC()) {
                    console.log(target.name + " is knocked prone");
                    target.isProne = true;
                }
            }
        }
        else {
            console.log("Miss");
        }
    }

    wantsToTearApart(enemyList) {
        var target = this.determineTarget(enemyList);
        return (this.AP >= 2 && target.isProne);
    }
    tearApart(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        // Cost
        this.AP -= 2;
        // roll for hit
        var attackCheck = this.rollAttackCheckAgainst({ target: target, isMelee: true });
        console.log(this.name + " attacks with " + attackCheck);
        if (attackCheck >= target.getPD()) {
            // heavy, brutal etc.
            var powerAttackStacks = Math.floor((attackCheck - target.getPD()) / 5);
            //deal damage
            var damageAmount = 2 + powerAttackStacks;
            var damageType = DamageTypes.PIERCING;
            target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
            // Bleed Attack Effect
            var save = target.rollPhysicalSave();
            console.log(this.name + " tries to cause bleeding with DC of " + this.getSaveDC() + " against a save of " + save);
            if (save < this.getSaveDC()) {
                console.log(target.name + " got bleeding (now " + target.bleeding + " bleeding stacks)");
                target.bleeding++;
            }
        }
        else {
            console.log("Miss");
        }
    }
}

// Bear from: https://www.youtube.com/watch?v=b66lW2Mw-ug&t=902s
// Left out Swipe, because its more flavour then a significant difference
class Bear extends Character {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToBiteOrClaw()) { this.biteOrClaw(enemyList) };
    }

    wantsToBiteOrClaw() {
        return (this.AP >= 1);
    }
    biteOrClaw(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        //
        var powerAttackStacks = Math.floor(this.AP) - 1;
        this.AP = 0;
        // roll for hit
        var attackCheck = this.rollAttackCheckAgainst({ target: target, isMelee: true });
        console.log(this.name + " attacks with " + attackCheck);
        if (attackCheck >= target.getPD()) {
            // heavy, brutal etc.
            powerAttackStacks += Math.floor((attackCheck - target.getPD()) / 5);
            //deal damage
            var damageAmount = 2 + powerAttackStacks;
            var damageType = DamageTypes.SLASHING;
            target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
            //Maul effect
            if (Math.floor((attackCheck - target.getPD()) / 5) > 0) {
                target.AP -= 1 / 5;
            }
        }
        else {
            console.log("Miss");
        }
    }
}

// Buchstabenmonster
class Hunderthaender extends Character {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToChoke()) { this.choke(enemyList) };
        if (this.wantsToChoke()) { this.choke(enemyList) };
        if (this.wantsToBiteOrClaw()) { this.biteOrClaw(enemyList) };
        if (this.wantsToChoke()) { this.choke(enemyList) };
        if (this.wantsToChoke()) { this.choke(enemyList) };
        if (this.wantsToBiteOrClaw()) { this.biteOrClaw(enemyList) };
    }

    wantsToBiteOrClaw() {
        return (this.AP >= 1);
    }
    biteOrClaw(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        // Cost
        this.AP -= 1;
        // Grapple Attack Enhancement
        var triesToGrapple = false;
        if (this.AP >= 1) {
            this.AP -= 1;
            triesToGrapple = true;
        }
        // roll for hit
        var attackCheck = this.rollAttackCheckAgainst({ target: target, isMelee: true });
        console.log(this.name + " attacks with " + attackCheck);
        if (attackCheck >= target.getPD()) {
            // heavy, brutal etc.
            var powerAttackStacks = Math.floor((attackCheck - target.getPD()) / 5);
            //deal damage
            var damageAmount = 2 + powerAttackStacks;
            var damageType = DamageTypes.SLASHING;
            target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
            // Grappling Attack Enhancement
            if (triesToGrapple) {
                var save = target.rollPhysicalSave();
                console.log(this.name + " tries to grapple with DC of " + this.getSaveDC() + " against a save of " + save);
                if (save < this.getSaveDC()) {
                    console.log(this.name + " is successfully grappling someone");
                    this.isGrappling = true;
                }
            }
        }
        else {
            console.log("Miss");
        }
    }
    wantsToChoke() {
        return (this.AP >= 1 && this.isGrappling);
    }
    choke(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        // Cost
        this.AP -= 1;
        // lick Attack Enhancement
        var triesToLick = false;
        if (this.AP >= 2) {
            this.AP -= 2;
            triesToLick = true;
        }
        // roll for hit
        var attackCheck = this.rollAttackCheckAgainst({ target: target, isMelee: true });
        console.log(this.name + " chokes with " + attackCheck);
        if (attackCheck >= target.getPD()) {
            // heavy, brutal etc.
            var powerAttackStacks = Math.floor((attackCheck - target.getPD()) / 5);
            //deal damage
            var damageAmount = 3 + powerAttackStacks;
            var damageType = DamageTypes.BLUDGEONING;
            target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
            // Lick Attack Enhancement
            if (triesToLick) {
                var save = target.rollMentalSave();
                console.log(this.name + " tries to lick with DC of " + this.getSaveDC() + " against a save of " + save);
                if (save < this.getSaveDC()) {
                    console.log(this.name + " is successfully licked " + target.name);
                    target.bleeding++;
                    target.isImpaired = true;
                    target.isDazed = true;
                }
            }
        }
        else {
            console.log("Miss");
        }
    }

    // Getter
    getPD() {
        //Representing the Disadvantage when grappling (Nimble and Annoying)
        var PD = this.PD;
        if (this.isGrappling) {
            PD += 5;
        }
        return PD;
    }
}

class BefallenerZombie extends Character {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToBiteOrClaw()) { this.biteOrClaw(enemyList) };
    }

    wantsToBiteOrClaw() {
        return (this.AP >= 1);
    }
    biteOrClaw(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        //
        var powerAttackStacks = Math.floor(this.AP) - 1;
        this.AP = 0;
        // roll for hit
        var attackCheck = this.rollAttackCheckAgainst({ target: target, isMelee: true });
        console.log(this.name + " attacks with " + attackCheck);
        if (attackCheck >= target.getPD()) {
            // heavy, brutal etc.
            powerAttackStacks += Math.floor((attackCheck - target.getPD()) / 5);
            //deal damage
            var damageAmount = 2 + powerAttackStacks;
            var damageType = DamageTypes.SLASHING;
            target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
            //
            var save = target.rollMentalSave();
            console.log(this.name + " tries to cause exposed with DC of " + this.getSaveDC() + " against a save of " + save);
            if (save < this.getSaveDC()) {
                console.log(target.name + " is now exposed");
                target.isExposed = true;
            }
        }
        else {
            console.log("Miss");
        }
    }

    takeDamage({ damageAmount, damageType }) {
        super.takeDamage({ damageAmount, damageType });
        //
        var damageTypesThatSpawnMaggots = [DamageTypes.BLUDGEONING, DamageTypes.PIERCING, DamageTypes.SLASHING];
        if (damageTypesThatSpawnMaggots.includes(damageType)) {
            console.log(this.name + " spawns a maggot, because of the damage taken");
            //
            var maggotBlueprint = {
                class: Riesenmade,
                constructorObject: { name: "Riesenmade " + additionalSpawnIndex, MIG: 1, AGI: 2, CHA: 1, INT: -2, Lvl: 1, AP: 4, SP: 0, MP: 0, baseHP: 4, physicalArmor: 0, mysticalArmor: 0, physicalSaveBonus: 1, mentalSaveBonus: 0, master: this }
            };
            if (isThisAnEnemy(this)) {
                addEnemy({ enemyBlueprint: maggotBlueprint });
            }
            else {
                addPlayer({ playerBlueprint: maggotBlueprint });
            }
            additionalSpawnIndex++;
        }
    }

    protectMaggot({ damageAmount, damageType }) {
        if (this.AP < 1 || this.getHP() <= 0) {
            return false;
        }
        console.log(this.name + " protects maggot and halves " + damageAmount + " " + damageType + " damage");
        this.AP--;
        this.takeDamage({ damageAmount: damageAmount / 2, damageType: damageType });
        return true;
    }
}
class Riesenmade extends Character {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToBiteOrClaw()) { this.biteOrClaw(enemyList) };
    }

    wantsToBiteOrClaw() {
        return (this.AP >= 1);
    }
    biteOrClaw(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        // Cost
        this.AP -= 1;
        // Feast Attack Enhancement
        var triesToFeast = false;
        if (this.AP >= 1) {
            this.AP -= 1;
            triesToFeast = true;
        }
        // roll for hit
        var attackCheck = this.rollAttackCheckAgainst({ target: target, isMelee: true });
        console.log(this.name + " attacks with " + attackCheck);
        if (attackCheck >= target.getPD()) {
            // heavy, brutal etc.
            var powerAttackStacks = Math.floor((attackCheck - target.getPD()) / 5);
            //deal damage
            var damageAmount = 1 + powerAttackStacks;
            var damageType = DamageTypes.PIERCING;
            target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
            // Feast Attack Enhancement
            if (triesToFeast) {
                var save = target.rollPhysicalSave();
                console.log(this.name + " tries to feast with DC of " + this.getSaveDC() + " against a save of " + save);
                if (save < this.getSaveDC()) {
                    console.log(this.name + " feasts for one HP");
                    this.HP++;
                }
            }
        }
        else {
            console.log("Miss");
        }
    }

    takeDamage({ damageAmount, damageType }) {
        if (this.master != false) {
            if (this.master.protectMaggot({ damageAmount: damageAmount, damageType: damageType })) {
                damageAmount /= 2;
            }
        }
        //
        super.takeDamage({ damageAmount, damageType });
    }
}

class Riesenhuhn extends Character {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToSwallow()) { this.swallow(enemyList) };
        if (this.wantsToSwallow()) { this.swallow(enemyList) };
        if (this.wantsToBiteOrClaw()) { this.biteOrClaw(enemyList) };
        if (this.wantsToSwallow()) { this.swallow(enemyList) };
        if (this.wantsToBiteOrClaw()) { this.biteOrClaw(enemyList) };
    }

    wantsToBiteOrClaw() {
        return (this.AP >= 1);
    }
    biteOrClaw(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        // Cost
        this.AP -= 1;
        // Grapple Attack Enhancement
        var triesToGrapple = false;
        if (this.AP >= 1) {
            this.AP -= 1;
            triesToGrapple = true;
        }
        // roll for hit
        var attackCheck = this.rollAttackCheckAgainst({ target: target, isMelee: true });
        console.log(this.name + " attacks with " + attackCheck);
        if (attackCheck >= target.getPD()) {
            // heavy, brutal etc.
            var powerAttackStacks = Math.floor((attackCheck - target.getPD()) / 5);
            //deal damage
            var damageAmount = 4 + powerAttackStacks;
            var damageType = DamageTypes.BLUDGEONING;
            target.takeDamage({ damageAmount: damageAmount, damageType: damageType });
            // Grappling Attack Enhancement
            if (triesToGrapple) {
                var save = target.rollPhysicalSave();
                console.log(this.name + " tries to \"grapple\" with DC of " + this.getSaveDC() + " against a save of " + save);
                if (save < this.getSaveDC()) {
                    console.log(this.name + " is successfully \"grappling\" someone");
                    this.isGrappling = true;
                }
            }
        }
        else {
            console.log("Miss");
        }
    }
    wantsToSwallow() {
        return (this.AP >= 2 && this.isGrappling);
    }
    swallow(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        // Cost
        this.AP -= 2;
        // Swallowing
        var save = target.rollPhysicalSave();
        console.log(this.name + " tries to swallow with DC of " + this.getSaveDC() + " against a save of " + save);
        if (save < this.getSaveDC()) {
            console.log(this.name + " is successfully swallowed " + target.name);
            target.bleeding += 4;
            //reset so it doesnt swallow multiple times
            this.isGrappling = false;
        }
    }
}