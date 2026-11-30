// ===========================================
// The Dragon's Quest - Text Adventure Game
// A progression-based learning project
// ===========================================

// Include readline for player input
const readline = require('readline-sync');

// Game state variables
let playerName = "";
let playerHealth = 100;
let playerGold = 20;  // Starting gold
let gameRunning = true;
let inventory = [];
let firstTimePlayer = true;


// =========================================
// START Lab: Battle Calculator
// =========================================
// Weapon damage (starts at 0 until player buys a sword)
let weaponDamage = 0;      // Will increase to 10 when player gets a sword
console.log("\nStarting weapon damage: " + weaponDamage);
console.log("When you buy a sword, weapon damage will increase to 10!");

// Monster defense (affects combat outcomes)
let monsterDefense = 5;    // Monster's defense value
console.log("\nMonster defense: " + monsterDefense);
console.log("Monsters can withstand some damage in combat!");

// Healing potion restoration (matches final implementation)
let healingPotionValue = 30;  // How much health is restored
console.log("\nHealing potion value: " + healingPotionValue);
console.log("A potion will restore 30 health!");
// =========================================
// END Lab: Battle Calculator
// =========================================

console.log("=================================");
console.log("       The Dragon's Quest        ");
console.log("=================================");
console.log("\nYour quest: Defeat the dragon in the mountains!");

// Get player's name
playerName = readline.question("\nWhat is your name, brave adventurer? ");
console.log("\nWelcome, " + playerName + "!");
console.log("You start with " + playerGold + " gold.");
// console.log("\nStarting location is " + currentLocation);
// console.log("\nFirst time playing: " + firstTimePlayer);

// =========================================
// Start Lab: Story Choices
// =========================================
let currentLocation = "village";
let firstVisit = true;

// Location check & display


// Village Location Options
if (currentLocation === "village") {
    console.log("You're in a bustling " + currentLocation.toUpperCase());
    console.log("The blacksmith and market are nearby. Where would you like to go?");
    console.log("1: to visit the blacksmith...");
    console.log("2: to visit the market...");
    console.log("3: to enter the forest...");
    console.log("4: to check health status...");
    console.log("5: to quit the game...");

    if (firstVisit) {
        console.log("Welcome adventurer! Rumor has it there's a dragon in the mountains...");
        firstVisit = false
    }
} else if (currentLocation === "blacksmith") {
    console.log("You are at the " + currentLocation.toUpperCase());        
    console.log("The heat from the forge fills the air. Weapons and armor line the walls.");
    console.log("\nWhat would you like to do next.");
    console.log("1: to return to the village...");
    console.log("2: to check health status...");
    console.log("3: to be a quitter...");

}    
//Get player choice
let choice = readline.question("\n Enter a choice (number): ");
let choiceNumber = parseInt(choice);

//Choice handling
if (currentLocation === "village") {
    if (choiceNumber === 1) {
        currentLocation = "blacksmith";
        console.log("\nYou enter the blacksmith's shop.");
    } 
    else if (choiceNumber === 2) {
        console.log("\nMerchants call out their wares.");
    }
    else if (choiceNumber === 3) {
        console.log("\nA dark path leads into the forest. Strange noises echo from within.");
    }
    else if (choiceNumber === 4) {
        //Show status
        console.log("\n=== " + playerName + "'s Status ===");
        console.log("Health: " + playerHealth);
        console.log("Gold: " + playerGold);
        console.log("Location: " + currentLocation);
    }
    else if (choiceNumber === 5) {
        console.log("\nGoodbye, not so brave adventurer!");
    }
    else {
        console.log("\nInvalid choice! Please enter a number between 1 and 5.");
    }
}
else if (currentLocation === "blacksmith") {
    if (choiceNumber === 1) {
        currentLocation = "village";
        console.log("\nYou return to the vilage center.");
    }
    else if (choiceNumber === 2) {
        //Show status
        console.log("\n=== " + playerName + "'s Status ===");
        console.log("Health: " + playerHealth);
        console.log("Gold: " + playerGold);
        console.log("Location: " + currentLocation);
    }
    else if (choiceNumber === 3) {
        console.log("\nGoodbye, not so brave adventurer!");
    }
    else {
        console.log("\nInvalid choice! Please enter a number between 1 and 5.");
    }
}
// =========================================
// End Lab: Story Choices
// =========================================

