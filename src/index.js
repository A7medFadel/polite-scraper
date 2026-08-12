import { discoverBooks } from "./discover.js";
import { extractBooks } from "./extractor.js";
import { normalizeRecord } from "./normalizer.js";
import { bookSchema } from "./schema.js";
import { saveResults } from "./storage.js";

async function main() {
  try {
    const { books } = await discoverBooks();

    console.log(
      `\nStarting detail extraction for ${books.length} books...`
    );

    const rawRecords = await extractBooks(books);

    console.log("\n--- Extraction Summary ---");
    console.log(`detail_pages=${rawRecords.length}`);

    const validRecords = [];
    const errors = [];

    for (const rawRecord of rawRecords) {
      try {
        const normalizedRecord = normalizeRecord(rawRecord);

        const validatedRecord =
          bookSchema.parse(normalizedRecord);

        validRecords.push(validatedRecord);
      } catch (error) {
        errors.push({
          product_url: rawRecord.product_url,
          reason: error.message,
          record: rawRecord,
        });
      }
    }

    await saveResults(validRecords, errors);

    console.log("\n--- Validation Summary ---");
    console.log(`valid_records=${validRecords.length}`);
    console.log(`invalid_records=${errors.length}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

main();