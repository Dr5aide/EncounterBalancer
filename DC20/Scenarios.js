// The character are targeted and focused dead in descending order (So Tanks should be first etc.)
const scenarios = [
    {
        name: "3 Barbarians",
        characters: [
            {
                class: Barbarian,
                constructorObject: {
                    name: "Barbarian 1",
                    MIG: 3,
                    AGI: 1,
                    CHA: -2,
                    INT: 3,
                    Lvl: 2,
                    baseHP: 6,
                    precisionArmor: 1,
                    areaArmor: 0,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 1,
                    master: false
                }
            },
            {
                class: Barbarian,
                constructorObject: {
                    name: "Barbarian 2",
                    MIG: 3,
                    AGI: 1,
                    CHA: -2,
                    INT: 3,
                    Lvl: 2,
                    baseHP: 6,
                    precisionArmor: 1,
                    areaArmor: 0,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 1,
                    master: false
                }
            },
            {
                class: Barbarian,
                constructorObject: {
                    name: "Barbarian 3",
                    MIG: 3,
                    AGI: 1,
                    CHA: -2,
                    INT: 3,
                    Lvl: 2,
                    baseHP: 6,
                    precisionArmor: 1,
                    areaArmor: 0,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 1,
                    master: false
                }
            }
        ]
    },
    {
        name: "4 Barbarians",
        characters: [
            {
                class: Barbarian,
                constructorObject: {
                    name: "Barbarian 1",
                    MIG: 3,
                    AGI: 1,
                    CHA: -2,
                    INT: 3,
                    Lvl: 2,
                    baseHP: 6,
                    precisionArmor: 1,
                    areaArmor: 0,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 1,
                    master: false
                }
            },
            {
                class: Barbarian,
                constructorObject: {
                    name: "Barbarian 2",
                    MIG: 3,
                    AGI: 1,
                    CHA: -2,
                    INT: 3,
                    Lvl: 2,
                    baseHP: 6,
                    precisionArmor: 1,
                    areaArmor: 0,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 1,
                    master: false
                }
            },
            {
                class: Barbarian,
                constructorObject: {
                    name: "Barbarian 3",
                    MIG: 3,
                    AGI: 1,
                    CHA: -2,
                    INT: 3,
                    Lvl: 2,
                    baseHP: 6,
                    precisionArmor: 1,
                    areaArmor: 0,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 1,
                    master: false
                }
            },
            {
                class: Barbarian,
                constructorObject: {
                    name: "Barbarian 4",
                    MIG: 3,
                    AGI: 1,
                    CHA: -2,
                    INT: 3,
                    Lvl: 2,
                    baseHP: 6,
                    precisionArmor: 1,
                    areaArmor: 0,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 1,
                    master: false
                }
            }
        ]
    },
    {
        name: "4 Wolves",
        characters: [
            {
                class: Wolf,
                constructorObject: {
                    name: "Wolf 1",
                    MIG: 2,
                    AGI: 3,
                    CHA: -1,
                    INT: -2,
                    Lvl: 1,
                    AP: 4,
                    SP: 0,
                    MP: 0,
                    baseHP: 8,
                    precisionArmor: -1,
                    areaArmor: 1,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            },
            {
                class: Wolf,
                constructorObject: {
                    name: "Wolf 2",
                    MIG: 2,
                    AGI: 3,
                    CHA: -1,
                    INT: -2,
                    Lvl: 1,
                    AP: 4,
                    SP: 0,
                    MP: 0,
                    baseHP: 8,
                    precisionArmor: -1,
                    areaArmor: 1,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            },
            {
                class: Wolf,
                constructorObject: {
                    name: "Wolf 3",
                    MIG: 2,
                    AGI: 3,
                    CHA: -1,
                    INT: -2,
                    Lvl: 1,
                    AP: 4,
                    SP: 0,
                    MP: 0,
                    baseHP: 8,
                    precisionArmor: -1,
                    areaArmor: 1,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            },
            {
                class: Wolf,
                constructorObject: {
                    name: "Wolf 4",
                    MIG: 2,
                    AGI: 3,
                    CHA: -1,
                    INT: -2,
                    Lvl: 1,
                    AP: 4,
                    SP: 0,
                    MP: 0,
                    baseHP: 8,
                    precisionArmor: -1,
                    areaArmor: 1,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            }
        ]
    },
    {
        name: "3 Bears",
        characters: [
            {
                class: Bear,
                constructorObject: {
                    name: "Bear 1",
                    MIG: 3,
                    AGI: 0,
                    CHA: -2,
                    INT: -1,
                    Lvl: 2,
                    AP: 4,
                    SP: 0,
                    MP: 0,
                    baseHP: 15,
                    precisionArmor: 2,
                    areaArmor: 2,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            },
            {
                class: Bear,
                constructorObject: {
                    name: "Bear 2",
                    MIG: 3,
                    AGI: 0,
                    CHA: -2,
                    INT: -1,
                    Lvl: 2,
                    AP: 4,
                    SP: 0,
                    MP: 0,
                    baseHP: 15,
                    precisionArmor: 2,
                    areaArmor: 2,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            },
            {
                class: Bear,
                constructorObject: {
                    name: "Bear 3",
                    MIG: 3,
                    AGI: 0,
                    CHA: -2,
                    INT: -1,
                    Lvl: 2,
                    AP: 4,
                    SP: 0,
                    MP: 0,
                    baseHP: 15,
                    precisionArmor: 2,
                    areaArmor: 2,
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            }
        ]
    },
    {
        name: "2 Hunderhänder",
        characters: [
            {
                class: Hunderthaender,
                constructorObject: {
                    name: "Hunderthänder 1",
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
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            },
            {
                class: Hunderthaender,
                constructorObject: {
                    name: "Hunderhänder 2",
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
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            }
        ]
    },
    {
        name: "2 Hunderhänder (nerfed)",
        characters: [
            {
                class: Hunderthaender,
                constructorObject: {
                    name: "nerfed Hunderthänder 1",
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
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            },
            {
                class: Hunderthaender,
                constructorObject: {
                    name: "nerfed Hunderhänder 2",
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
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            }
        ]
    },
    {
        name: "1 Befallener Zombie",
        characters: [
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
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            }
        ]
    },
    {
        name: "1 Befallener Zombie (nerfed)",
        characters: [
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
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            }
        ]
    },
    {
        name: "1 Riesenhuhn",
        characters: [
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
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            }
        ]
    },
    {
        name: "1 Riesenhuhn (nerfed)",
        characters: [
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
                    physicalSaveBonus: 1,
                    mentalSaveBonus: 0,
                    master: false
                }
            }
        ]
    }
];
