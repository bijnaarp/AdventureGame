const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

test("blacksmith option 3 returns to the village", () => {
  const source = fs.readFileSync(
    path.join(__dirname, "..", "AdventureGame.js"),
    "utf8"
  );
  const choices = ["1", "3", "4", "7"];
  const output = [];
  const readline = {
    question(prompt) {
      if (prompt.includes("What is your name")) {
        return "Test Adventurer";
      }
      if (prompt.includes("Enter choice")) {
        return choices.shift() || "6";
      }
      throw new Error("Unexpected prompt: " + prompt);
    },
  };
  const gameModule = {};
  const gameRequire = (name) => {
    if (name === "readline-sync") {
      return readline;
    }
    throw new Error("Unexpected module: " + name);
  };
  gameRequire.main = gameModule;

  vm.runInNewContext(source, {
    console: {
      log: (...args) => output.push(args.join(" ")),
    },
    module: gameModule,
    process: { exit: (code) => { throw new Error("Unexpected exit: " + code); } },
    require: gameRequire,
  });

  assert.match(
    output.join("\n"),
    /You are currently at: blacksmith[\s\S]*You return to the village\.[\s\S]*You are currently at: village[\s\S]*Location: village/
  );
});
