import { discoverBooks } from "./discover.js";

async function main() {
  try {
    await discoverBooks();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

main();