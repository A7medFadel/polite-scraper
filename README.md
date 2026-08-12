# The Polite Scraper

A small and polite Node.js web scraper built as part of the Backend AI Engineering Week 5 assignment.

The scraper collects 60 books from the first three catalogue pages of Books to Scrape, extracts book details, normalizes the data, validates every record with Zod, and stores clean JSON output.

## Target

Target: Books to Scrape

URL:
https://books.toscrape.com/

The website is a public sandbox created for learning and practicing web scraping.

Scope:

- First 3 catalogue pages only
- 20 books per page
- 60 unique books total

## Robots.txt

The scraper checks:

https://books.toscrape.com/robots.txt

Result:

- HTTP 404
- No robots.txt file was found

A missing robots.txt file is not treated as permission to scrape.

The scraper is limited to the assignment scope and uses polite request behavior.

## Data Collected

Each book contains:

- `title`
- `product_url`
- `price_text`
- `price_gbp`
- `availability_text`
- `rating_text`
- `description`
- `source_page`
- `fetched_at`

## Project Structure

```text
polite-scraper/
│
├── src/
│   ├── discover.js
│   ├── extractor.js
│   ├── http.js
│   ├── index.js
│   ├── normalizer.js
│   ├── schema.js
│   └── storage.js
│
├── output/
│   ├── books.json
│   └── errors.json
│
├── cache/
│   ├── catalogue-page-*.html
│   └── books/
│       └── book-*.html
│
├── package.json
├── package-lock.json
├── .gitignore
└── README.md