// All creatures that can be added to a side. Their names have to be unique, because the scenarios
// refer to them.
const creatures = [
    {
        class: Berserker,
        constructorObject: {
            name: "Berserker",
            MIG: 3,
            AGI: 1,
            CHA: -2,
            INT: 3,
            Lvl: 2,
            precisionArmor: 1,
            areaArmor: 0,
            master: false
        }
    },
    {
        class: Wolf,
        constructorObject: {
            name: "Wolf",
            MIG: 2,
            AGI: 3,
            CHA: -1,
            INT: -2,
            Lvl: 1,
            AP: 4,
            SP: 0,
            MP: 0,
            baseHP: 9,
            precisionArmor: 1,
            areaArmor: 1,
            stealthBonus: 2,
            awarenessBonus: 2,
            master: false
        }
    },
    {
        class: Bear,
        constructorObject: {
            name: "Bear",
            MIG: 3,
            AGI: 0,
            CHA: -2,
            INT: -1,
            Lvl: 2,
            AP: 4,
            SP: 0,
            MP: 0,
            baseHP: 17,
            precisionArmor: 3,
            areaArmor: 2,
            awarenessBonus: 2,
            master: false
        }
    },
    {
        class: Hunderthaender,
        constructorObject: {
            name: "Hunderthänder",
            MIG: 1,
            AGI: 3,
            CHA: -2,
            INT: 0,
            Lvl: 4,
            AP: 4,
            SP: 0,
            MP: 0,
            baseHP: 11,
            precisionArmor: 0,
            areaArmor: 0,
            master: false
        }
    },
    {
        class: Hunderthaender,
        constructorObject: {
            name: "nerfed Hunderthänder",
            MIG: 0,
            AGI: 3,
            CHA: -2,
            INT: 0,
            Lvl: 2,
            AP: 4,
            SP: 0,
            MP: 0,
            baseHP: 7,
            precisionArmor: 0,
            areaArmor: 0,
            master: false
        }
    },
    {
        class: BefallenerZombie,
        constructorObject: {
            name: "Befallener Zombie",
            MIG: 2,
            AGI: -1,
            CHA: -1,
            INT: -2,
            Lvl: 6,
            AP: 3,
            SP: 0,
            MP: 0,
            baseHP: 24,
            precisionArmor: 0,
            areaArmor: 0,
            master: false
        }
    },
    {
        class: BefallenerZombie,
        constructorObject: {
            name: "nerfed Befallener Zombie",
            MIG: 2,
            AGI: -1,
            CHA: -1,
            INT: -2,
            Lvl: 4,
            AP: 3,
            SP: 0,
            MP: 0,
            baseHP: 16,
            precisionArmor: 0,
            areaArmor: 0,
            master: false
        }
    },
    {
        class: Riesenhuhn,
        constructorObject: {
            name: "Riesenhuhn",
            MIG: 4,
            AGI: 1,
            CHA: 1,
            INT: -2,
            Lvl: 6,
            AP: 4,
            SP: 0,
            MP: 0,
            baseHP: 38,
            precisionArmor: 2,
            areaArmor: 0,
            master: false
        }
    },
    {
        class: Riesenhuhn,
        constructorObject: {
            name: "nerfed Riesenhuhn",
            MIG: 3,
            AGI: 1,
            CHA: 1,
            INT: -2,
            Lvl: 4,
            AP: 4,
            SP: 0,
            MP: 0,
            baseHP: 28,
            precisionArmor: 2,
            areaArmor: 0,
            master: false
        }
    }
];
