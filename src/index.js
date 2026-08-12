import { discoverBooks } from "./discover.js";
import { extractBooks } from "./extractor.js";

async function main() {
  try {
    const { books } = await discoverBooks();

    console.log(`\nStarting detail extraction for ${books.length} books...`);

    const records = await extractBooks(books);

    console.log("\n--- Extraction Summary ---");
    console.log(`detail_pages=${records.length}`);

    if (records.length > 0) {
      console.log("\nFirst raw record:");
      console.log(JSON.stringify(records[0], null, 2));
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

main();