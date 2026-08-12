import fs from "fs/promises";
import path from "path";
import * as cheerio from "cheerio";
import { fetchWithRetry, delay } from "./http.js";

const CACHE_DIR = path.join("cache", "books");

function getCacheFile(index) {
  return path.join(
    CACHE_DIR,
    `book-${index}.html`
  );
}

async function fetchBookPage(url, index) {
  await fs.mkdir(CACHE_DIR, { recursive: true });

  const cacheFile = getCacheFile(index);

  // Check cache first
  try {
    const cachedHtml = await fs.readFile(
      cacheFile,
      "utf-8"
    );

    console.log(`CACHE HIT: book ${index}`);

    return {
      html: cachedHtml,
      fromCache: true,
    };
  } catch {
    // Cache does not exist, so fetch from website.
  }

  console.log(`FETCH: book ${index}`);

  const response = await fetchWithRetry(url);

  const html = await response.text();

  await fs.writeFile(
    cacheFile,
    html,
    "utf-8"
  );

  console.log(`Saved: ${cacheFile}`);

  return {
    html,
    fromCache: false,
  };
}

function extractBookData(
  html,
  productUrl,
  sourcePage
) {
  const $ = cheerio.load(html);

  const title = $("div.product_main h1")
    .text()
    .trim();

  const priceText = $("div.product_main .price_color")
    .first()
    .text()
    .trim();

  const availabilityText = $(
    "div.product_main .availability"
  )
    .text()
    .replace(/\s+/g, " ")
    .trim();

  const ratingText =
    $("div.product_main .star-rating")
      .attr("class")
      ?.replace("star-rating", "")
      .trim() || "";

  const descriptionElement =
    $("#product_description").next("p");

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
    const {
      product_url,
      source_page,
    } = books[i];

    console.log(
      `\nExtracting book ${i + 1}/${books.length}`
    );

    try {
      const result = await fetchBookPage(
        product_url,
        i + 1
      );

      const record = extractBookData(
        result.html,
        product_url,
        source_page
      );

      records.push(record);

      // Delay only after a real HTTP request.
      if (
        !result.fromCache &&
        i < books.length - 1
      ) {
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