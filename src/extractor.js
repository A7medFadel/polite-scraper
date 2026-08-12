import fs from "fs/promises";
import path from "path";
import * as cheerio from "cheerio";

const CACHE_DIR = path.join("cache", "books");

const USER_AGENT =
  "FlyRankInternship-A9/1.0 (+https://github.com/your-username/polite-scraper)";

const TIMEOUT_MS = 5000;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getCacheFile(index) {
  return path.join(CACHE_DIR, `book-${index}.html`);
}

async function fetchBookPage(url, index) {
  await fs.mkdir(CACHE_DIR, { recursive: true });

  const cacheFile = getCacheFile(index);

  try {
    const html = await fs.readFile(cacheFile, "utf-8");

    console.log(`CACHE HIT: book ${index}`);

    return html;
  } catch {
    console.log(`FETCH: book ${index}`);
  }

  const response = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}`);
  }

  const html = await response.text();

  await fs.writeFile(cacheFile, html, "utf-8");

  console.log(`Saved: ${cacheFile}`);

  return html;
}

function extractBookData(html, productUrl, sourcePage) {
  const $ = cheerio.load(html);

  const title = $("div.product_main h1").text().trim();

  const priceText = $("div.product_main .price_color")
    .first()
    .text()
    .trim();

  const availabilityText = $("div.product_main .availability")
    .text()
    .replace(/\s+/g, " ")
    .trim();

  const ratingText =
    $("div.product_main .star-rating")
      .attr("class")
      ?.replace("star-rating", "")
      .trim() || "";

  const descriptionElement = $("#product_description").next("p");

  const description = descriptionElement.length
    ? descriptionElement.text().trim()
    : null;

  return {
    title,
    product_url: productUrl,
    price_text: priceText,
    availability_text: availabilityText,
    rating_text: ratingText,
    description,
    source_page: sourcePage,
    fetched_at: new Date().toISOString(),
  };
}

export async function extractBooks(books) {
  const records = [];

  for (let i = 0; i < books.length; i++) {
    const { product_url, source_page } = books[i];

    console.log(`\nExtracting book ${i + 1}/${books.length}`);

    try {
      const html = await fetchBookPage(product_url, i + 1);

      const record = extractBookData(
        html,
        product_url,
        source_page
      );

      records.push(record);

      // Only delay when making a real request.
      if (i < books.length - 1) {
        await delay(500);
      }
    } catch (error) {
      console.error(
        `Failed book ${i + 1}: ${product_url} - ${error.message}`
      );

      // Continue with the next book.
    }
  }

  return records;
}