import fs from "fs/promises";
import path from "path";

const OUTPUT_DIR = path.join("output");
const BOOKS_FILE = path.join(OUTPUT_DIR, "books.json");
const ERRORS_FILE = path.join(OUTPUT_DIR, "errors.json");

export async function saveResults(validRecords, errors) {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  await fs.writeFile(
    BOOKS_FILE,
    JSON.stringify(validRecords, null, 2),
    "utf-8"
  );

  await fs.writeFile(
    ERRORS_FILE,
    JSON.stringify(errors, null, 2),
    "utf-8"
  );

  console.log(`\nSaved ${validRecords.length} valid records`);
  console.log(`Saved ${errors.length} errors`);

  console.log(`Books: ${BOOKS_FILE}`);
  console.log(`Errors: ${ERRORS_FILE}`);
}