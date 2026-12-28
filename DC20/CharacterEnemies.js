// Just fold the classes in that you don't need for reference
// Saves that let the target choose between two attributes
const MIGHT_OR_AGILITY = [Attributes.MIGHT, Attributes.AGILITY];
const CHARISMA_OR_INTELLIGENCE = [Attributes.CHARISMA, Attributes.INTELLIGENCE];

// Wolf from: DC20 Monster Starter Pack with +2 AP for prone, because prone is scary shit
class Wolf extends EnemyCharacter {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToTearApart(enemyList)) {
            this.tearApart(enemyList);
        }
        if (this.wantsToTearApart(enemyList)) {
            this.tearApart(enemyList);
        }
        if (this.wantsToBiteOrClaw()) {
            this.biteOrClaw(enemyList);
        }
        if (this.wantsToTearApart(enemyList)) {
            this.tearApart(enemyList);
        }
        if (this.wantsToBiteOrClaw()) {
            this.biteOrClaw(enemyList);
        }
    }

    wantsToBiteOrClaw() {
        return this.AP >= 1 && this.pushedSpaces == 0;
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
        this.attack({
            target: target,
            isMelee: true,
            damage: 1,
            damageType: DamageTypes.SLASHING
        });
        // Prone Attack Enhancement
        if (
            triesToProne &&
            this.forceSave({ target, attributes: MIGHT_OR_AGILITY, effect: "prone" }) > 0
        ) {
            console.log(target.name + " is knocked prone");
            target.statusConditions[StatusConditions.PRONE] = 1;
        }
    }

    wantsToTearApart(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return false;
        }
        return (
            this.AP >= 2 &&
            this.pushedSpaces == 0 &&
            target.statusConditions[StatusConditions.PRONE]
        );
    }
    tearApart(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        // Cost
        this.AP -= 2;
        this.attack({
            target: target,
            isMelee: true,
            damage: 2,
            damageType: DamageTypes.PIERCING
        });
        // Bleed Attack Effect
        if (
            this.forceSave({ target, attributes: [Attributes.MIGHT], effect: "cause bleeding" }) > 0
        ) {
            target.statusConditions[StatusConditions.BLEEDING]++;
            console.log(
                target.name +
                    " got bleeding (now " +
                    target.statusConditions[StatusConditions.BLEEDING] +
                    " bleeding stacks)"
            );
        }
    }
}

// Bear from: DC20 Monster Starter Pack
// Left out Swipe, because its more flavour then a significant difference
class Bear extends EnemyCharacter {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToBiteOrClaw()) {
            this.biteOrClaw(enemyList);
        }
    }

    wantsToBiteOrClaw() {
        return this.AP >= 1 && this.pushedSpaces == 0;
    }
    biteOrClaw(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        // Everything left is spent on the Power Enhancement
        var bonusDamage = this.AP - 1;
        this.AP = 0;
        var result = this.attack({
            target: target,
            isMelee: true,
            damage: 2 + bonusDamage,
            damageType: DamageTypes.SLASHING
        });
        // Maul: only on Heavy Hits. Pushes 1 Space, +1 when the Save fails by 5
        if (result.isHeavy) {
            var failedBy = this.forceSave({
                target,
                attributes: [Attributes.MIGHT],
                effect: "maul"
            });
            if (failedBy > 0) {
                target.push(failedBy >= 5 ? 2 : 1);
            }
        }
    }
}

// Buchstabenmonster
class Hunderthaender extends EnemyCharacter {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToChoke()) {
            this.choke();
        }
        if (this.wantsToChoke()) {
            this.choke();
        }
        if (this.wantsToBiteOrClaw()) {
            this.biteOrClaw(enemyList);
        }
        if (this.wantsToChoke()) {
            this.choke();
        }
        if (this.wantsToChoke()) {
            this.choke();
        }
        if (this.wantsToBiteOrClaw()) {
            this.biteOrClaw(enemyList);
        }
    }

    wantsToBiteOrClaw() {
        return this.AP >= 1 && this.pushedSpaces == 0;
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
        this.attack({
            target: target,
            isMelee: true,
            damage: 2,
            damageType: DamageTypes.SLASHING
        });
        // Grappling Attack Enhancement
        if (
            triesToGrapple &&
            target.getHP() > 0 &&
            this.forceSave({ target, attributes: MIGHT_OR_AGILITY, effect: "grapple" }) > 0
        ) {
            console.log(this.name + " is successfully grappling " + target.name);
            this.grappledTarget = target;
        }
    }
    wantsToChoke() {
        return this.AP >= 1 && this.grappledTarget !== false;
    }
    choke() {
        var target = this.grappledTarget;
        // Cost
        this.AP -= 1;
        // lick Attack Enhancement
        var triesToLick = false;
        if (this.AP >= 2) {
            this.AP -= 2;
            triesToLick = true;
        }
        this.attack({
            target: target,
            isMelee: true,
            damage: 3,
            damageType: DamageTypes.BLUDGEONING,
            verb: "chokes"
        });
        // Lick Attack Enhancement
        if (
            triesToLick &&
            this.forceSave({ target, attributes: CHARISMA_OR_INTELLIGENCE, effect: "lick" }) > 0
        ) {
            console.log(this.name + " successfully licked " + target.name);
            target.statusConditions[StatusConditions.BLEEDING]++;
            target.statusConditions[StatusConditions.IMPAIRED] = 1;
            target.statusConditions[StatusConditions.DAZED] = 1;
        }
    }

    // Getter
    // Attackers have Disadvantage while it is grappling (Nimble and Annoying)
    getAdvantageForAttackers() {
        return this.grappledTarget !== false ? -1 : 0;
    }
}

class BefallenerZombie extends EnemyCharacter {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToBiteOrClaw()) {
            this.biteOrClaw(enemyList);
        }
    }

    wantsToBiteOrClaw() {
        return this.AP >= 1 && this.pushedSpaces == 0;
    }
    biteOrClaw(enemyList) {
        var target = this.determineTarget(enemyList);
        if (target === false) {
            return;
        }
        // Everything left is spent on damage
        var bonusDamage = this.AP - 1;
        this.AP = 0;
        this.attack({
            target: target,
            isMelee: true,
            damage: 2 + bonusDamage,
            damageType: DamageTypes.SLASHING
        });
        //
        if (
            this.forceSave({
                target,
                attributes: CHARISMA_OR_INTELLIGENCE,
                effect: "cause exposed"
            }) > 0
        ) {
            console.log(target.name + " is now exposed");
            target.statusConditions[StatusConditions.EXPOSED]++;
        }
    }

    takeDamage({ damageAmount, damageType }) {
        super.takeDamage({ damageAmount, damageType });
        //
        var damageTypesThatSpawnMaggots = [
            DamageTypes.BLUDGEONING,
            DamageTypes.PIERCING,
            DamageTypes.SLASHING
        ];
        if (damageTypesThatSpawnMaggots.includes(damageType)) {
            console.log(this.name + " spawns a maggot, because of the damage taken");
            //
            var maggotBlueprint = {
                class: Riesenmade,
                constructorObject: {
                    name: "Riesenmade " + additionalSpawnIndex,
                    MIG: 1,
                    AGI: 2,
                    CHA: 1,
                    INT: -2,
                    Lvl: 1,
                    AP: 4,
                    SP: 0,
                    MP: 0,
                    baseHP: 4,
                    precisionArmor: 0,
                    areaArmor: 0,
                    master: this
                }
            };
            if (isThisAnEnemy(this)) {
                addEnemy({ enemyBlueprint: maggotBlueprint });
            } else {
                addPlayer({ playerBlueprint: maggotBlueprint });
            }
            additionalSpawnIndex++;
        }
    }

    // Shares the damage with the maggot. Shared damage is rounded up for both (p. 39)
    protectMaggot({ damageAmount, damageType }) {
        if (this.AP < 1 || this.isDead()) {
            return false;
        }
        console.log(
            this.name + " protects maggot and shares " + damageAmount + " " + damageType + " damage"
        );
        this.AP--;
        this.takeDamage({ damageAmount: Math.ceil(damageAmount / 2), damageType: damageType });
        return true;
    }
}
class Riesenmade extends EnemyCharacter {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToBiteOrClaw()) {
            this.biteOrClaw(enemyList);
        }
    }

    wantsToBiteOrClaw() {
        return this.AP >= 1 && this.pushedSpaces == 0;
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
        var result = this.attack({
            target: target,
            isMelee: true,
            damage: 1,
            damageType: DamageTypes.PIERCING
        });
        // Feast Attack Enhancement (needs a Hit, because it heals instead of affecting the target)
        if (
            triesToFeast &&
            result.isHit &&
            this.forceSave({ target, attributes: MIGHT_OR_AGILITY, effect: "feast" }) > 0
        ) {
            console.log(this.name + " feasts for one HP");
            this.heal(1);
        }
    }

    takeDamage({ damageAmount, damageType }) {
        if (this.master != false && !this.isDead()) {
            if (
                this.master.protectMaggot({
                    damageAmount: damageAmount,
                    damageType: damageType
                })
            ) {
                damageAmount = Math.ceil(damageAmount / 2);
            }
        }
        //
        super.takeDamage({ damageAmount, damageType });
    }
}

class Riesenhuhn extends EnemyCharacter {
    // Methods
    takeTurn({ enemyList, allyList }) {
        // Basecall
        if (super.takeTurn({ enemyList, allyList }) === false) {
            return;
        }
        // Order in which this character tries to act
        if (this.wantsToSwallow()) {
            this.swallow();
        }
        if (this.wantsToSwallow()) {
            this.swallow();
        }
        if (this.wantsToBiteOrClaw()) {
            this.biteOrClaw(enemyList);
        }
        if (this.wantsToSwallow()) {
            this.swallow();
        }
        if (this.wantsToBiteOrClaw()) {
            this.biteOrClaw(enemyList);
        }
    }

    wantsToBiteOrClaw() {
        return this.AP >= 1 && this.pushedSpaces == 0;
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
        this.attack({
            target: target,
            isMelee: true,
            damage: 4,
            damageType: DamageTypes.BLUDGEONING
        });
        // Grappling Attack Enhancement
        if (
            triesToGrapple &&
            target.getHP() > 0 &&
            this.forceSave({ target, attributes: MIGHT_OR_AGILITY, effect: '"grapple"' }) > 0
        ) {
            console.log(this.name + ' is successfully "grappling" ' + target.name);
            this.grappledTarget = target;
        }
    }
    wantsToSwallow() {
        return this.AP >= 2 && this.grappledTarget !== false;
    }
    swallow() {
        var target = this.grappledTarget;
        // Cost
        this.AP -= 2;
        // Swallowing
        if (this.forceSave({ target, attributes: MIGHT_OR_AGILITY, effect: "swallow" }) > 0) {
            console.log(this.name + " successfully swallowed " + target.name);
            target.statusConditions[StatusConditions.BLEEDING] += 4;
            //reset so it doesnt swallow multiple times
            this.grappledTarget = false;
        }
    }
}
