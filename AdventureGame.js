// ===========================================
// The Dragon's Quest - Text Adventure Game
// A progression-based learning project
// ===========================================

// Include readline for player input
const readline = require("readline-sync");

// Game state variables
let gameRunning = true;
let playerName = "";
let playerHealth = 100;
let playerGold = 20; // Starting gold
let currentLocation = "village";

// Weapon damage (starts at 0 until player buys a sword)
let weaponDamage = 0; // Base weapon damage
let monsterDefense = 5; // Monster's defense value
let healingPotionValue = 30; // How much health is restored

// Item templates with properties
const healthPotion = {
  name: "Health Potion",
  type: "potion",
  value: 5, // Cost in gold
  effect: 30, // Healing amount
  description: "Restores 30 health points",
};

const sword = {
  name: "Sword",
  type: "weapon",
  value: 10, // Cost in gold
  effect: 10, // Damage amount
  description: "A sturdy blade for combat",
};

const shield = {
  name: "Wooden Shield",
  type: "armor",
  value: 8, // Cost in gold
  effect: 5, // Protection amount
  description: "Reduces damage taken in combat",
};

const steelSword = {
  name: "Steel Sword",
  type: "weapon",
  value: 20, // Cost in gold
  effect: 20, // Damage amount
  description: "A better blade for combat",
};

const ironShield = {
  name: "Iron Shield",
  type: "armor",
  value: 15, // Cost in gold
  effect: 20, // Protection amount
  description: "Much better to reduce damage taken in combat",
};

// Create empty inventory array (from previous lab)
let inventory = []; // Will now store item objects instead of strings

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
      console.log(
        "   " + (index + 1) + ". " + item.name + " - " + item.description
      );
    });
  }
}

/**
 * Displays the current location and presents numbered choices for actions
 * @param {string} location The player's current location
 */
function showLocation(currentLocation) {
  console.log("You are currently at: " + currentLocation);
  console.log("What would you like to do?");
  
  // Display options based on the current location
  switch (currentLocation) {
    case "village":
      console.log("1. Visit the blacksmith");
      console.log("2. Go to the forest");
      console.log("3. Rest at the inn");
      console.log("4. Travel to the Dragon's Lair");
      break;

    case "blacksmith":
      console.log("1. Buy items");
      console.log("2. Sell items");
      console.log("3. Return to the village");
      break;

    case "Forest":
      console.log("1. Fight a goblin");
      console.log("2. Fight a wolf");
      console.log("3. Return to the village");
      break;

    case "Dragon's Lair":
      console.log("1. Fight the dragon");
      console.log("2. Return to the forest");
      break;

    default:
      console.log("1. Explore the area");
      console.log("2. Return to the village");
      break;
  }

  console.log("Enter the number of your choice:");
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
  return inventory.some((item) => item.type === type);
}

/**
 * Handles monster battles
 * Automatically uses the best weapon and armor
 * Checks if player has weapon and manages combat results
 * @returns {boolean} true if player wins, false if they retreat
 */
function handleCombat(enemy, isDragon = false) {
  // Set monster stats based on battle type
  if (isDragon) {
    enemy.damage = 20;
    enemy.health = 50;
    console.log("A dragon appears! This will be a tough battle...");
  } else {
    enemy.damage = 10;
    enemy.health = 20;
    console.log(`A ${enemy.name} appears! Prepare for battle.`);
  }

  // Automatically equip the best weapon and armor
  const bestWeapon = getBestItem("weapon");
  const bestArmor = getBestItem("armor");

  if (!bestWeapon) {
    console.log("You have no weapon to fight with! You retreat.");
    return false; // Player retreats if no weapon is available
  }

  console.log(`You equip your best weapon: ${bestWeapon.name} (Effect: ${bestWeapon.effect})`);
  if (bestArmor) {
    console.log(`You equip your best armor: ${bestArmor.name} (Protection: ${bestArmor.effect})`);
  } else {
    console.log("You have no armor equipped!");
  }

  // Adjust player stats based on equipped items
  const weaponDamage = bestWeapon.effect;
  const armorProtection = bestArmor ? bestArmor.effect : 0;

  // Make the dragon battle more difficult
  if (isDragon) {
    enemy.health *= 2; // Double the dragon's health
    enemy.damage *= 1.5; // Increase the dragon's damage
    console.log("The dragon is stronger than any foe you've faced before!");
  }

  // Combat logic
  while (playerHealth > 0 && enemy.health > 0) {
    // Player attacks the enemy
    enemy.health -= weaponDamage;
    console.log(`You attack the ${enemy.name}, dealing ${weaponDamage} damage!`);
    if (enemy.health <= 0) {
      console.log(`You defeated the ${enemy.name}!`);
      return true; // Player wins
    }

    // Enemy attacks the player
    const rawDamage = enemy.damage;
    const reducedDamage = Math.max(1, rawDamage - armorProtection); // Ensure minimum damage of 1
    playerHealth -= reducedDamage;

    console.log(
      `The ${enemy.name} attacks you, dealing ${reducedDamage} damage! (Reduced by ${armorProtection} from your armor)`
    );

    if (playerHealth <= 0) {
      console.log("You have been defeated!");
      return false; // Player loses
    }
  }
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
    console.log(index + 1 + ". " + item.name);
  });

  let choice = readline.question("Use which item? (number or 'cancel'): ");
  if (choice === "cancel") return false;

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
    console.log(index + 1 + ". " + item.name + " - " + item.description);
  });
}

// Array of all items
const items = [
  {
    name: "Wooden Sword",
    type: "weapon",
    value: 10,
    effect: 10,
    description: "A sturdy blade for combat",
  },
  {
    name: "Wooden Shield",
    type: "armor",
    value: 8,
    effect: 5,
    description: "Reduces damage taken in combat",
  },
  {
    name: "Steel Sword",
    type: "weapon",
    value: 20,
    effect: 20,
    description: "A better blade for combat",
  },
  {
    name: "Iron Shield",
    type: "armor",
    value: 15,
    effect: 20,
    description: "Much better to reduce damage taken in combat",
  },
];

// Function to get items by type
function getItemsByType(type) {
  return items.filter(item => item.type === type);
}

// Example usage
console.log(getItemsByType("weapon")); // Returns all weapon items
console.log(getItemsByType("armor"));  // Returns all armor items

// Function to get the best item by type
function getBestItem(type) {
  const itemsByType = getItemsByType(type); // Get items of the specified type
  if (itemsByType.length === 0) {
    return null; // Return null if no items of the specified type are found
  }
  return itemsByType.reduce((bestItem, currentItem) => 
    currentItem.effect > bestItem.effect ? currentItem : bestItem
  );
}

// Example usage
console.log(getBestItem("weapon")); // Returns the weapon with the highest effect
console.log(getBestItem("armor"));  // Returns the armor with the highest effect
console.log(getBestItem("potion")); // Returns null if no items of this type exist

// Function to check if the player has good enough equipment to face the dragon
function hasGoodEquipment() {
  const weapons = getItemsByType("weapon");
  const armors = getItemsByType("armor");

  // Check for the advanced weapon (Steel Sword)
  const hasSteelSword = weapons.some(weapon => weapon.name === "Steel Sword");

  // Check if the player has any armor
  const hasArmor = armors.length > 0;

  // Return true if both conditions are met, false otherwise
  return hasSteelSword && hasArmor;
}

// Example usage
console.log(hasGoodEquipment()); // Returns true if the player has Steel Sword and any armor


// ===========================
// Shopping Functions
// Functions that handle buying items
// ===========================

/**
 * Handles purchasing weapons and armor at the blacksmith
 */
function buyFromBlacksmith() {
  const blacksmithItems = [
    { name: "Simple Sword", type: "weapon", value: 20, effect: 10, description: "A basic sword for beginners." },
    { name: "Steel Sword", type: "weapon", value: 50, effect: 20, description: "A powerful blade for combat." },
    { name: "Iron Shield", type: "armor", value: 40, effect: 15, description: "A sturdy shield for protection." },
  ];

  console.log("\nWelcome to the Blacksmith! Here are the items for sale:");
  blacksmithItems.forEach((item, index) => {
    console.log(
      `${index + 1}. ${item.name} (${item.type}) - ${item.value} gold\n   Effect: ${item.effect}\n   ${item.description}`
    );
  });

  const choice = parseInt(readline.question("Enter the number of the item you want to buy: ")) - 1;

  if (choice >= 0 && choice < blacksmithItems.length) {
    const selectedItem = blacksmithItems[choice];
    if (playerGold >= selectedItem.value) {
      console.log(`\nBlacksmith: 'A fine choice! Here's your ${selectedItem.name}.'`);
      playerGold -= selectedItem.value;
      inventory.push({ ...selectedItem }); // Add a copy of the item to the inventory
      console.log(`You bought a ${selectedItem.name} for ${selectedItem.value} gold!`);
      console.log(`Gold remaining: ${playerGold}`);
    } else {
      console.log("\nBlacksmith: 'Come back when you have more gold!'");
    }
  } else {
    console.log("Invalid choice. Please try again.");
  }
}

/**
 * Handles purchasing potions at the market
 */
function buyFromMarket() {
  const marketItems = [
    { name: "Health Potion", type: "potion", value: 10, effect: 20, description: "Restores 20 health points." },
    { name: "Mana Potion", type: "potion", value: 15, effect: 15, description: "Restores 15 mana points." },
  ];

  console.log("\nWelcome to the Market! Here are the items for sale:");
  marketItems.forEach((item, index) => {
    console.log(
      `${index + 1}. ${item.name} (${item.type}) - ${item.value} gold\n   Effect: ${item.effect}\n   ${item.description}`
    );
  });

  const choice = parseInt(readline.question("Enter the number of the item you want to buy: ")) - 1;

  if (choice >= 0 && choice < marketItems.length) {
    const selectedItem = marketItems[choice];
    if (playerGold >= selectedItem.value) {
      console.log(`\nMarket Vendor: 'Thank you for purchasing a ${selectedItem.name}!'`);
      playerGold -= selectedItem.value;
      inventory.push({ ...selectedItem }); // Add a copy of the item to the inventory
      console.log(`You bought a ${selectedItem.name} for ${selectedItem.value} gold!`);
      console.log(`Gold remaining: ${playerGold}`);
    } else {
      console.log("\nMarket Vendor: 'You don't have enough gold for that!'");
    }
  } else {
    console.log("Invalid choice. Please try again.");
  }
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
  console.log(
    "- In other locations, choose the return option to go back to the village"
  );

  console.log("\nBattle Information:");
  console.log("- You need a weapon to win battles");
  console.log("- Weapons have different damage values");
  console.log("- Monsters appear in the forest");
  console.log("- Without a weapon, you'll lose health when retreating");

  console.log("\nItem Usage:");
  console.log("- Health potions restore health based on their effect value");
  console.log(
    "- You can buy potions at the market for " + healthPotion.value + " gold"
  );
  console.log(
    "- You can buy a sword at the blacksmith for " + sword.value + " gold"
  );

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
 * Handles player movement between locations
 * @param {number} choice The number corresponding to the player's choice
 * @returns {boolean} True if the move is successful, false otherwise
 */
function move(choice) {
  let newLocation = currentLocation;

  switch (currentLocation) {
    case "village":
      if (choice === 1) {
        newLocation = "blacksmith";
      } else if (choice === 2) {
        newLocation = "Forest";
      } else if (choice === 3) {
        console.log("You rest at the inn and recover your health.");
        playerHealth = 100; // Restore player's health
        return true;
      } else if (choice === 4) {
        if (hasGoodEquipment()) {
          newLocation = "Dragon's Lair";
        } else {
          console.log("You are not well-equipped to travel to the Dragon's Lair. Get better equipment first!");
          return false;
        }
      } else {
        console.log("Invalid choice. Please try again.");
        return false;
      }
      break;

    case "blacksmith":
      if (choice === 1) {
        buyFromBlacksmith();
        return true;
      } else if (choice === 2) {
        buyFromMarket();
        return true;
      } else if (choice === 3) {
        newLocation = "village";
        console.log("You return to the village.");
        currentLocation = newLocation; // Update the player's location
        return true; // Exit the function after updating the location
      } else {
        console.log("Invalid choice. Please try again.");
        return false;
      }
      break;

    case "Forest":
      if (choice === 1) {
        console.log("You encounter a goblin and prepare for combat!");
        const goblin = { name: "Goblin", health: 20, damage: 10 };
        handleCombat(goblin);
        return true;
      } else if (choice === 2) {
        console.log("You encounter a wolf and prepare for combat!");
        const wolf = { name: "Wolf", health: 25, damage: 12 };
        handleCombat(wolf);
        return true;
      } else if (choice === 3) {
        newLocation = "village";
      } else {
        console.log("Invalid choice. Please try again.");
        return false;
      }
      break;

    case "Dragon's Lair":
      if (choice === 1) {
        console.log("You face the mighty dragon!");
        const dragon = { name: "Dragon", health: 100, damage: 20 };
        const result = handleCombat(dragon, true);
        if (result) {
          console.log("Congratulations! You have defeated the mighty dragon and saved the kingdom!");
          console.log("You are hailed as a hero and your name will be remembered for generations.");
          process.exit(0); // End the game after the special ending
        }
        return true;
      } else if (choice === 2) {
        newLocation = "Forest";
      } else {
        console.log("Invalid choice. Please try again.");
        return false;
      }
      break;

    default:
      console.log("You are in an unknown location. Returning to the village.");
      newLocation = "village";
      break;
  }

  console.log(`You move to: ${newLocation}`);
  currentLocation = newLocation; // Update the player's location
  return true;
}
  
  // ===========================
  // Input Validation
  // Functions that validate player input
  // ===========================
  
  /**
   * Validates if the player's input is a valid choice
   * @param {number} choice The player's input
   * @param {number} maxChoices The maximum number of valid choices
   * @returns {boolean} True if the choice is valid, false otherwise
   */
  function isValidChoice(choice, maxChoices) {
    return Number.isInteger(choice) && choice > 0 && choice <= maxChoices;
  }
  
  /**
   * Handles player input with validation and retry logic
   * @param {string} promptMessage The message to display to the player
   * @param {number} maxChoices The maximum number of valid choices
   * @returns {number} The validated player choice
   */
  function getPlayerInput(promptMessage, maxChoices) {
    let choice;
    while (true) {
      try {
        choice = parseInt(prompt(promptMessage), 10);
        if (!isValidChoice(choice, maxChoices)) {
          throw new Error(`Invalid input. Please enter a number between 1 and ${maxChoices}.`);
        }
        return choice; // Return the valid choice
      } catch (error) {
        console.log(error.message); // Display the error message
      }
    }
  }

// ===========================
// Main Game Loop
// Controls the flow of the game
// ===========================

if (require.main === module) {
  console.log("=================================");
  console.log("       The Dragon's Quest        ");
  console.log("=================================");
  console.log("\nYour quest: Defeat the dragon in the mountains!");

  // Get player's name
  playerName = readline.question("\nWhat is your name, brave adventurer? ");
  console.log("\nWelcome, " + playerName + "!");
  console.log("You start with " + playerGold + " gold.");

  while (gameRunning) {
    // Show current location and choices
    showLocation(currentLocation);

    // Get and validate player choice
    let validChoice = false;
    while (!validChoice) {
      try {
        let choice = readline.question("\nEnter choice (number): ");

        // Check for empty input
        if (choice.trim() === "") {
          throw "Please enter a number!";
        }

        // Convert to number and check if it's a valid number
        let choiceNum = parseInt(choice);
        if (isNaN(choiceNum)) {
          throw "That's not a number! Please enter a number.";
        }

        // Handle choices based on location
        if (currentLocation === "village") {
          if (choiceNum < 1 || choiceNum > 7) {
            throw "Please enter a number between 1 and 7.";
          }

          validChoice = true;

          if (choiceNum <= 3) {
            move(choiceNum);
          } else if (choiceNum === 4) {
            showStatus();
          } else if (choiceNum === 5) {
            useItem();
          } else if (choiceNum === 6) {
            showHelp();
          } else if (choiceNum === 7) {
            gameRunning = false;
            console.log("\nThanks for playing!");
          }
        } else if (currentLocation === "blacksmith") {
          if (choiceNum < 1 || choiceNum > 6) {
            throw "Please enter a number between 1 and 6.";
          }

          validChoice = true;

          if (choiceNum === 1) {
            buyFromBlacksmith();
          } else if (choiceNum === 2) {
            move(choiceNum);
          } else if (choiceNum === 3) {
            move(choiceNum);
          } else if (choiceNum === 4) {
            useItem();
          } else if (choiceNum === 5) {
            showHelp();
          } else if (choiceNum === 6) {
            gameRunning = false;
            console.log("\nThanks for playing!");
          }
        } else if (currentLocation === "market") {
          if (choiceNum < 1 || choiceNum > 6) {
            throw "Please enter a number between 1 and 6.";
          }

          validChoice = true;

          if (choiceNum === 1) {
            buyFromMarket();
          } else if (choiceNum === 2) {
            move(choiceNum);
          } else if (choiceNum === 3) {
            showStatus();
          } else if (choiceNum === 4) {
            useItem();
          } else if (choiceNum === 5) {
            showHelp();
          } else if (choiceNum === 6) {
            gameRunning = false;
            console.log("\nThanks for playing!");
          }
        } else if (currentLocation === "forest") {
          if (choiceNum < 1 || choiceNum > 5) {
            throw "Please enter a number between 1 and 5.";
          }

          validChoice = true;

          if (choiceNum === 1) {
            move(choiceNum);
          } else if (choiceNum === 2) {
            showStatus();
          } else if (choiceNum === 3) {
            useItem();
          } else if (choiceNum === 4) {
            showHelp();
          } else if (choiceNum === 5) {
            gameRunning = false;
            console.log("\nThanks for playing!");
          }
        }
      } catch (error) {
        console.log("\nError: " + error);
        console.log("Please try again!");
      }
    }

    // Check if player died
    if (playerHealth <= 0) {
      console.log("\nGame Over! Your health reached 0!");
      gameRunning = false;
    }
  }
}
