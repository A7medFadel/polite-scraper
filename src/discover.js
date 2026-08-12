import fs from "fs/promises";
import path from "path";
import * as cheerio from "cheerio";
import { fetchWithRetry } from "./http.js";

const BASE_URL = "https://books.toscrape.com";
const START_URL = `${BASE_URL}/catalogue/page-1.html`;

const CACHE_DIR = path.join("cache");

async function loadPage(url, pageNumber) {
  const cacheFile = path.join(
    CACHE_DIR,
    `catalogue-page-${pageNumber}.html`
  );

  await fs.mkdir(CACHE_DIR, { recursive: true });

  // Check cache first
  try {
    const cachedHtml = await fs.readFile(cacheFile, "utf-8");

    console.log(`CACHE HIT: page ${pageNumber}`);

    return {
      html: cachedHtml,
      fromCache: true,
    };
  } catch {
    // Cache does not exist, so fetch from website.
  }

  console.log(`FETCH: page ${pageNumber}`);

  const response = await fetchWithRetry(url);

  const html = await response.text();

  await fs.writeFile(cacheFile, html, "utf-8");

  console.log(`Saved: ${cacheFile}`);

  return {
    html,
    fromCache: false,
  };
}

function extractBookLinks(html, pageUrl) {
  const $ = cheerio.load(html);

  const links = [];

  $("article.product_pod h3 a").each((_, element) => {
    const href = $(element).attr("href");

    if (!href) {
      return;
    }

    const absoluteUrl = new URL(href, pageUrl).href;

    links.push(absoluteUrl);
  });

  return links;
}

function extractNextUrl(html, pageUrl) {
  const $ = cheerio.load(html);

  const nextHref = $("li.next a").attr("href");

  if (!nextHref) {
    return null;
  }

  return new URL(nextHref, pageUrl).href;
}

export async function discoverBooks() {
  const allBooks = [];
  const cataloguePages = [];

  let currentUrl = START_URL;
  let pageNumber = 1;

  while (pageNumber <= 3) {
    console.log(`\nProcessing catalogue page ${pageNumber}`);
    console.log(currentUrl);

    const result = await loadPage(currentUrl, pageNumber);

    const bookLinks = extractBookLinks(
      result.html,
      currentUrl
    );

    console.log(
      `Books found on page ${pageNumber}: ${bookLinks.length}`
    );

    for (const bookUrl of bookLinks) {
      allBooks.push({
        product_url: bookUrl,
        source_page: currentUrl,
      });
    }

    cataloguePages.push(currentUrl);

    if (pageNumber === 3) {
      break;
    }

    const nextUrl = extractNextUrl(
      result.html,
      currentUrl
    );

    if (!nextUrl) {
      throw new Error(
        `Next page link not found on catalogue page ${pageNumber}`
      );
    }

    currentUrl = nextUrl;
    pageNumber++;
  }

  // Remove duplicate product URLs
  const uniqueMap = new Map();

  for (const book of allBooks) {
    if (!uniqueMap.has(book.product_url)) {
      uniqueMap.set(book.product_url, book);
    }
  }

  const uniqueBooks = [...uniqueMap.values()];

  console.log("\n--- Discovery Summary ---");
  console.log(`catalogue_pages=${cataloguePages.length}`);
  console.log(`discovered=${allBooks.length}`);
  console.log(`unique_urls=${uniqueBooks.length}`);

  return {
    cataloguePages,
    books: uniqueBooks,
  };
}