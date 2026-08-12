import fs from "fs/promises";
import path from "path";

const BASE_URL = "https://books.toscrape.com";
const CATALOGUE_URL = `${BASE_URL}/catalogue/page-1.html`;

const CACHE_DIR = path.join("cache");
const CACHE_FILE = path.join(CACHE_DIR, "catalogue-page-1.html");

const USER_AGENT =
  "FlyRankInternship-A9/1.0 (+https://github.com/your-username/polite-scraper)";

const TIMEOUT_MS = 5000;

async function fetchAndCacheCataloguePage() {
  await fs.mkdir(CACHE_DIR, { recursive: true });

  // Check cache first
  try {
    const cachedHtml = await fs.readFile(CACHE_FILE, "utf-8");

    console.log("CACHE HIT");
    console.log(`Response size: ${Buffer.byteLength(cachedHtml)} bytes`);

    return cachedHtml;
  } catch {
    // Cache does not exist, so we fetch from the website.
  }

  console.log("FETCH");
  console.log(`URL: ${CATALOGUE_URL}`);

  try {
    const response = await fetch(CATALOGUE_URL, {
      headers: {
        "User-Agent": USER_AGENT,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    console.log(`Status: ${response.status}`);

    if (response.status !== 200) {
      throw new Error(`Failed to fetch page. Status: ${response.status}`);
    }

    const html = await response.text();

    await fs.writeFile(CACHE_FILE, html, "utf-8");

    console.log(`Response size: ${Buffer.byteLength(html)} bytes`);
    console.log(`Saved to: ${CACHE_FILE}`);

    return html;
  } catch (error) {
    console.error(`Fetch failed: ${error.message}`);
    throw error;
  }
}

async function main() {
  try {
    await fetchAndCacheCataloguePage();
  } catch {
    process.exitCode = 1;
  }
}

main();