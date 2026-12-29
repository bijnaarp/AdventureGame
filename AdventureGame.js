// ===========================================
// The Dragon's Quest - Text Adventure Game
// A progression-based learning project
// ===========================================

// Include readline for player input
const readline = require('readline-sync');

// Game state variables
let gameRunning = true;
let playerName = "";
let playerHealth = 100;
let playerGold = 20;  // Starting gold
let currentLocation = "village";

// Weapon damage (starts at 0 until player buys a sword)
let weaponDamage = 0;      // Base weapon damage
let monsterDefense = 5;    // Monster's defense value
let healingPotionValue = 30;  // How much health is restored

// =========================================
// START Lab: Enhanced Item System
// =========================================
// Item templates with properties
const healthPotion = {
    name: "Health Potion",
    type: "potion",
    value: 5,     // Cost in gold
    effect: 30,   // Healing amount
    description: "Restores 30 health points"
};

const sword = {
    name: "Sword",
    type: "weapon",
    value: 10,    // Cost in gold
    effect: 10,   // Damage amount
    description: "A sturdy blade for combat"
};

// Wooden Shield
const shield = {
    name: "Wooden Shield",
    type: "armor",
    value: 8,
    effect: 5,
    description: "Reduces damage taken in combat"
};

// Steel Sword
const steelSword = {
    name: "Steel Sword",
    type: "weapon",
    value: 20,
    effect: 20,
    description: "A stronger blade that deals more damage"
};

// Iron Shield
const ironShield = {
    name: "Iron Shield",
    type: "armor",
    value: 15,
    effect: 20,
    description: "Provides better protection than a wooden shield"
};

// Create empty inventory array (from previous lab)
let inventory = [];  // Will now store item objects instead of strings

/**
 * Returns all inventory items matching a specific type
 * @param {string} type The item type ("weapon", "armor", or "potion")
 * @returns {Array} Array of matching items
 */
function getItemsByType(type) {
    return inventory.filter(item => item.type === type);
}

/**
 * Finds the best item of a specified type
 * @param {string} type The item type
 * @returns {Object|null} Best item or null
 */
function getBestItem(type) {
    const itemsByType = getItemsByType(type);

    if (itemsByType.length === 0) {
        return null;
    }

    return itemsByType.reduce((bestItem, currentItem) => {
        return currentItem.effect > bestItem.effect
            ? currentItem
            : bestItem;
    });
}

/**
 * Checks if the player has good enough equipment
 * to face the dragon
 * @returns {boolean} True if properly equipped
 */
function hasGoodEquipment() {
    const weapons = getItemsByType("weapon");
    const armors = getItemsByType("armor");

    // Check if player owns a Steel Sword
    const hasSteelSword = weapons.some(
        weapon => weapon.name === "Steel Sword"
    );

    // Check if player owns any armor
    const hasArmor = armors.length > 0;

    // Player needs both a Steel Sword and armor
    return hasSteelSword && hasArmor;
}

// ===========================
// Display Functions
// Functions that show game information to the player
// ===========================

/**
 * Shows the player's current stats
 * Displays health, gold, and current location
 */
function showStatus() {
    console.log("\n=== " + playerName + "'s Status ===");
    console.log("❤️  Health: " + playerHealth);
    console.log("💰 Gold: " + playerGold);
    console.log("📍 Location: " + currentLocation);
    
    // Enhanced inventory display with item details
    console.log("🎒 Inventory: ");
    if (inventory.length === 0) {
        console.log("   Nothing in inventory");
    } else {
        inventory.forEach((item, index) => {
            console.log("   " + (index + 1) + ". " + item.name + " - " + item.description);
        });
    }
}

function dragonVictory() {

    console.log("\n=================================");
    console.log("          VICTORY!");
    console.log("=================================");

    console.log(
        "\nCongratulations, " + playerName + "!"
    );

    console.log(
        "You defeated the mighty Dragon!"
    );

    console.log(
        "The kingdom is saved!"
    );

    console.log(
        "You are now known as a legendary hero!"
    );

    console.log("\n=== FINAL PLAYER STATS ===");

    showStatus();

    console.log("\nThank you for playing The Dragon's Quest!");

    gameRunning = false;
}

/**
 * Shows the current location's description and available choices
 */
function showLocation() {
    console.log("\n=== " + currentLocation.toUpperCase() + " ===");
    console.log("What would you like to do?");

    switch (currentLocation) {

        case "village":
            console.log("1. Visit the blacksmith");
            console.log("2. Visit the market");
            console.log("3. Go to the forest");
            console.log("4. Check status");
            console.log("5. Use item");
            console.log("6. Help");
            console.log("7. Quit game");
            break;

        case "blacksmith":
            console.log("1. Buy weapons or armor");
            console.log("2. Return to village");
            console.log("3. Check status");
            console.log("4. Use item");
            console.log("5. Help");
            console.log("6. Quit game");
            break;

        case "market":
            console.log("1. Buy potions");
            console.log("2. Return to village");
            console.log("3. Check status");
            console.log("4. Use item");
            console.log("5. Help");
            console.log("6. Quit game");
            break;

        case "forest":
            console.log("1. Fight a monster");
            console.log("2. Travel to Dragon's Lair");
            console.log("3. Return to village");
            console.log("4. Check status");
            console.log("5. Use item");
            console.log("6. Help");
            console.log("7. Quit game");
            break;

        case "dragonLair":
            console.log("1. Fight the Dragon");
            console.log("2. Return to forest");
            console.log("3. Check status");
            console.log("4. Use item");
            console.log("5. Help");
            console.log("6. Quit game");
            break;

        default:
            console.log("Unknown location!");
            break;
    }
}

// ===========================
// Combat Functions
// Functions that handle battles and health
// ===========================

/**
 * Checks if player has an item of specified type 
 * @param {string} type The type of item to check for
 * @returns {boolean} True if player has the item type
 */
function hasItemType(type) {
    return inventory.some(item => item.type === type);
}

/**
 * Handles regular monster and dragon battles
 * Automatically selects the best weapon and armor
 * Calculates damage and armor protection
 *
 * @param {boolean} isDragon - True for dragon battles
 * @returns {boolean} True if player wins, false otherwise
 */
function handleCombat(isDragon = false) {

    // ===========================
    // Monster Stats
    // ===========================

    let monsterHealth;
    let monsterDamage;
    let monsterName;

    if (isDragon) {
        monsterName = "Dragon";
        monsterHealth = 50;
        monsterDamage = 20;

        console.log("\nA mighty Dragon appears!");
        console.log("Prepare for a difficult battle!");

    } else {
        monsterName = "Monster";
        monsterHealth = 20;
        monsterDamage = 10;

        console.log("\nA wild Monster appears!");
    }

    // ===========================
    // Automatic Equipment Selection
    // ===========================

    const bestWeapon = getBestItem("weapon");
    const bestArmor = getBestItem("armor");

    // Check if player has a weapon
    if (!bestWeapon) {
        console.log("\nYou have no weapon!");
        console.log("You must retreat!");

        updateHealth(-20);

        return false;
    }

    // Check equipment requirements for dragon
    if (isDragon && !hasGoodEquipment()) {
        console.log("\nYour equipment is not strong enough!");
        console.log("You need a Steel Sword and armor to fight the Dragon!");

        return false;
    }

    // Display equipped weapon
    console.log("\n=== EQUIPMENT ===");

    console.log(
        "Weapon: " + bestWeapon.name +
        " (Damage: " + bestWeapon.effect + ")"
    );

    // Display equipped armor
    if (bestArmor) {
        console.log(
            "Armor: " + bestArmor.name +
            " (Protection: " + bestArmor.effect + ")"
        );
    } else {
        console.log("Armor: None");
    }

    // ===========================
    // Damage Calculations
    // ===========================

    const weaponDamage = bestWeapon.effect;

    const armorProtection = bestArmor
        ? bestArmor.effect
        : 0;

    console.log("\n=== BATTLE START ===");

    console.log(monsterName + " Health: " + monsterHealth);
    console.log("Player Health: " + playerHealth);

    // ===========================
    // Combat Loop
    // ===========================

    while (monsterHealth > 0 && playerHealth > 0) {

        // Player attacks monster
        console.log("\nYou attack the " + monsterName + "!");

        monsterHealth -= weaponDamage;

        if (monsterHealth < 0) {
            monsterHealth = 0;
        }

        console.log(
            "You deal " + weaponDamage + " damage!"
        );

        console.log(
            monsterName + " Health: " + monsterHealth
        );

        // Check if monster is defeated
        if (monsterHealth <= 0) {

            console.log(
                "\nYou defeated the " + monsterName + "!"
            );

            if (isDragon) {
                return true
                );

            } else {
                console.log(
                    "Victory! You found 10 gold!"
                );

                playerGold += 10;
            }

            return true;
        }

        // ===========================
        // Monster Attacks Player
        // ===========================

        console.log(
            "\nThe " + monsterName + " attacks you!"
        );

        // Calculate reduced damage
        const damageTaken = Math.max(
            1,
            monsterDamage - armorProtection
        );

        // Calculate actual protection received
        const damageBlocked = monsterDamage - damageTaken;

        console.log(
            "Monster attack damage: " + monsterDamage
        );

        console.log(
            "Armor blocked: " + damageBlocked + " damage"
        );

        console.log(
            "You take " + damageTaken + " damage!"
        );

        // Update player health
        updateHealth(-damageTaken);

        // Check if player is defeated
        if (playerHealth <= 0) {

            console.log("\nYou have been defeated!");

            return false;
        }
    }

    return false;
}

/**
 * Updates player health, keeping it between 0 and 100
 * @param {number} amount Amount to change health by (positive for healing, negative for damage)
 * @returns {number} The new health value
 */
function updateHealth(amount) {
    playerHealth += amount;
    
    if (playerHealth > 100) {
        playerHealth = 100;
        console.log("You're at full health!");
    }
    if (playerHealth < 0) {
        playerHealth = 0;
        console.log("You're gravely wounded!");
    }
    
    console.log("Health is now: " + playerHealth);
    return playerHealth;
}

// ===========================
// Item Functions
// Functions that handle item usage and inventory
// ===========================

/**
 * Handles using items like potions
 * @returns {boolean} true if item was used successfully, false if not
 */
function useItem() {
    if (inventory.length === 0) {
        console.log("\nYou have no items!");
        return false;
    }

    console.log("\n=== Inventory ===");
    inventory.forEach((item, index) => {
        console.log((index + 1) + ". " + item.name);
    });
    
    let choice = readline.question("Use which item? (number or 'cancel'): ");
    if (choice === 'cancel') return false;
    
    let index = parseInt(choice) - 1;
    if (index >= 0 && index < inventory.length) {
        let item = inventory[index];
        
        if (item.type === "potion") {
            console.log("\nYou drink the " + item.name + ".");
            updateHealth(item.effect);
            inventory.splice(index, 1);
            console.log("Health restored to: " + playerHealth);
            return true;
        } else if (item.type === "weapon") {
            console.log("\nYou ready your " + item.name + " for battle.");
            return true;
        }
    } else {
        console.log("\nInvalid item number!");
    }
    return false;
}

/**
 * Displays the player's inventory
 */
function checkInventory() {
    console.log("\n=== INVENTORY ===");
    if (inventory.length === 0) {
        console.log("Your inventory is empty!");
        return;
    }
    
    // Display all inventory items with numbers and descriptions
    inventory.forEach((item, index) => {
        console.log((index + 1) + ". " + item.name + " - " + item.description);
    });
}

// ===========================
// Shopping Functions
// Functions that handle buying items
// ===========================

/**
 * Handles purchasing items at the blacksmith
 */
function buyFromBlacksmith() {

    const blacksmithItems = [
        sword,
        shield,
        steelSword,
        ironShield
    ];

    console.log("\n=== BLACKSMITH SHOP ===");

    blacksmithItems.forEach((item, index) => {
        console.log(
            `${index + 1}. ${item.name} - ${item.value} gold`
        );
        console.log(`   ${item.description}`);
        console.log(`   Effect: ${item.effect}`);
    });

    console.log("0. Cancel");

    const choice = getPlayerInput(
        "Choose an item to purchase: ",
        blacksmithItems.length,
        true
    );

    if (choice === 0) {
        console.log("You leave the shop.");
        return false;
    }

    const selectedItem = blacksmithItems[choice - 1];

    if (playerGold < selectedItem.value) {
        console.log("You don't have enough gold!");
        return false;
    }

    playerGold -= selectedItem.value;
    inventory.push({ ...selectedItem });

    console.log(`You purchased ${selectedItem.name}!`);
    console.log(`Gold remaining: ${playerGold}`);

    return true;
}

/**
 * Handles purchasing items at the market
 */
function buyFromMarket() {

    const marketItems = [
        healthPotion
    ];

    console.log("\n=== MARKET ===");

    marketItems.forEach((item, index) => {
        console.log(
            `${index + 1}. ${item.name} - ${item.value} gold`
        );
        console.log(`   ${item.description}`);
        console.log(`   Healing: ${item.effect}`);
    });

    console.log("0. Cancel");

    const choice = getPlayerInput(
        "Choose an item to purchase: ",
        marketItems.length,
        true
    );

    if (choice === 0) {
        console.log("You leave the market.");
        return false;
    }

    const selectedItem = marketItems[choice - 1];

    if (playerGold < selectedItem.value) {
        console.log("You don't have enough gold!");
        return false;
    }

    playerGold -= selectedItem.value;
    inventory.push({ ...selectedItem });

    console.log(`You purchased ${selectedItem.name}!`);
    console.log(`Gold remaining: ${playerGold}`);

    return true;
}


// ===========================
// Help System
// Provides information about available commands
// ===========================

/**
 * Shows all available game commands and how to use them
 */
function showHelp() {
    console.log("\n=== AVAILABLE COMMANDS ===");
    
    console.log("\nMovement Commands:");
    console.log("- In the village, choose 1-3 to travel to different locations");
    console.log("- In other locations, choose the return option to go back to the village");
    
    console.log("\nBattle Information:");
    console.log("- You need a weapon to win battles");
    console.log("- Weapons have different damage values");
    console.log("- Monsters appear in the forest");
    console.log("- Without a weapon, you'll lose health when retreating");
    
    console.log("\nItem Usage:");
    console.log("- Health potions restore health based on their effect value");
    console.log("- You can buy potions at the market for " + healthPotion.value + " gold");
    console.log("- You can buy a sword at the blacksmith for " + sword.value + " gold");
    
    console.log("\nOther Commands:");
    console.log("- Choose the status option to see your health and gold");
    console.log("- Choose the help option to see this message again");
    console.log("- Choose the quit option to end the game");
    
    console.log("\nTips:");
    console.log("- Keep healing potions for dangerous areas");
    console.log("- Defeat monsters to earn gold");
    console.log("- Health can't go above 100");
}

// ===========================
// Movement Functions
// Functions that handle player movement
// ===========================

/**
 * Handles movement between locations
 * @param {number} choiceNum The chosen option number
 * @returns {boolean} True if movement was successful
 */
function move(choiceNum) {

    switch (currentLocation) {

        case "village":

            if (choiceNum === 1) {
                currentLocation = "blacksmith";
                console.log("\nYou enter the blacksmith's shop.");
                return true;
            }

            if (choiceNum === 2) {
                currentLocation = "market";
                console.log("\nYou enter the market.");
                return true;
            }

            if (choiceNum === 3) {
                currentLocation = "forest";
                console.log("\nYou enter the dark forest.");
                return true;
            }

            break;

        case "blacksmith":
        case "market":

            if (choiceNum === 2) {
                currentLocation = "village";
                console.log("\nYou return to the village.");
                return true;
            }

            break;

        case "forest":

            if (choiceNum === 2) {

                if (!hasGoodEquipment()) {
                    console.log(
                        "\nYou need a Steel Sword and armor " +
                        "to enter the Dragon's Lair!"
                    );
                    return false;
                }

                currentLocation = "dragonLair";

                console.log(
                    "\nYou enter the dangerous Dragon's Lair!"
                );

                return true;
            }

            if (choiceNum === 3) {
                currentLocation = "village";
                console.log("\nYou return to the village.");
                return true;
            }

            break;

        case "dragonLair":

            if (choiceNum === 2) {
                currentLocation = "forest";
                console.log("\nYou return to the forest.");
                return true;
            }

            break;
    }

    console.log("Invalid movement choice!");
    return false;
}

// ===========================
// Input Validation
// Functions that validate player input
// ===========================

/**
 * Validates if a choice number is within valid range
 * @param {string} input The user input to validate
 * @param {number} max The maximum valid choice number
 * @returns {boolean} True if choice is valid
 */
/**
 * Validates player input
 */
function isValidChoice(input, max, allowZero = false) {

    const choice = Number(input);

    if (input.trim() === "") {
        return false;
    }

    if (!Number.isInteger(choice)) {
        return false;
    }

    const minimum = allowZero ? 0 : 1;

    return choice >= minimum && choice <= max;
}

/**
 * Gets validated player input
 */
function getPlayerInput(message, max, allowZero = false) {

    while (true) {

        try {

            const input = readline.question(message);

            if (!isValidChoice(input, max, allowZero)) {
                const minimum = allowZero ? 0 : 1;

                throw new Error(
                    `Please enter a whole number between ${minimum} and ${max}.`
                );
            }

            return Number(input);

        } catch (error) {

            console.log("\nError: " + error.message);
            console.log("Please try again!\n");
        }
    }
}

// ===========================
// Main Game Loop
// Controls the flow of the game
// ===========================

console.log("=================================");
console.log("       The Dragon's Quest        ");
console.log("=================================");
console.log("\nYour quest: Defeat the dragon in the mountains!");

// Get player's name
playerName = readline.question("\nWhat is your name, brave adventurer? ");
console.log("\nWelcome, " + playerName + "!");
console.log("You start with " + playerGold + " gold.");

while (gameRunning) {

    // Check if player has died
    if (playerHealth <= 0) {
        console.log("\nGAME OVER!");
        console.log("Your health reached 0.");
        gameRunning = false;
        break;
    }

    // Display current location
    showLocation();

    // Determine maximum choices
    let maxChoices;

    switch (currentLocation) {

        case "village":
            maxChoices = 7;
            break;

        case "blacksmith":
        case "market":
        case "dragonLair":
            maxChoices = 6;
            break;

        case "forest":
            maxChoices = 7;
            break;

        default:
            console.log("Unknown location!");
            currentLocation = "village";
            continue;
    }

    // Get validated input
    const choiceNum = getPlayerInput(
        "\nEnter choice (number): ",
        maxChoices
    );

    // ===========================
    // Village Actions
    // ===========================

    if (currentLocation === "village") {

        if (choiceNum <= 3) {
            move(choiceNum);
        }
        else if (choiceNum === 4) {
            showStatus();
        }
        else if (choiceNum === 5) {
            useItem();
        }
        else if (choiceNum === 6) {
            showHelp();
        }
        else if (choiceNum === 7) {
            gameRunning = false;
            console.log("\nThanks for playing!");
        }
    }

    // ===========================
    // Blacksmith Actions
    // ===========================

    else if (currentLocation === "blacksmith") {

        if (choiceNum === 1) {
            buyFromBlacksmith();
        }
        else if (choiceNum === 2) {
            move(choiceNum);
        }
        else if (choiceNum === 3) {
            showStatus();
        }
        else if (choiceNum === 4) {
            useItem();
        }
        else if (choiceNum === 5) {
            showHelp();
        }
        else if (choiceNum === 6) {
            gameRunning = false;
            console.log("\nThanks for playing!");
        }
    }

    // ===========================
    // Market Actions
    // ===========================

    else if (currentLocation === "market") {

        if (choiceNum === 1) {
            buyFromMarket();
        }
        else if (choiceNum === 2) {
            move(choiceNum);
        }
        else if (choiceNum === 3) {
            showStatus();
        }
        else if (choiceNum === 4) {
            useItem();
        }
        else if (choiceNum === 5) {
            showHelp();
        }
        else if (choiceNum === 6) {
            gameRunning = false;
            console.log("\nThanks for playing!");
        }
    }

    // ===========================
    // Forest Actions
    // ===========================

    else if (currentLocation === "forest") {

        if (choiceNum === 1) {
            handleCombat(false);
        }
        else if (choiceNum === 2 || choiceNum === 3) {
            move(choiceNum);
        }
        else if (choiceNum === 4) {
            showStatus();
        }
        else if (choiceNum === 5) {
            useItem();
        }
        else if (choiceNum === 6) {
            showHelp();
        }
        else if (choiceNum === 7) {
            gameRunning = false;
            console.log("\nThanks for playing!");
        }
    }

    // ===========================
    // Dragon's Lair Actions
    // ===========================

    else if (currentLocation === "dragonLair") {

        if (choiceNum === 1) {

            const victory = handleCombat(true);

            if (victory) {
                dragonVictory();
            }
        }
        else if (choiceNum === 2) {
            move(choiceNum);
        }
        else if (choiceNum === 3) {
            showStatus();
        }
        else if (choiceNum === 4) {
            useItem();
        }
        else if (choiceNum === 5) {
            showHelp();
        }
        else if (choiceNum === 6) {
            gameRunning = false;
            console.log("\nThanks for playing!");
        }
    }
}

// =========================================
// END Lab: Enhanced Item System
// =========================================
