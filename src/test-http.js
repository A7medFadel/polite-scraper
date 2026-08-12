import { fetchWithRetry } from "./http.js";

async function main() {
  try {
    const response = await fetchWithRetry(
      "https://books.toscrape.com/catalogue/page-1.html"
    );

    console.log(`Status: ${response.status}`);

    const html = await response.text();

    console.log(`Received: ${html.length} bytes`);
  } catch (error) {
    console.error(`Failed: ${error.message}`);
    process.exitCode = 1;
  }
}

main();