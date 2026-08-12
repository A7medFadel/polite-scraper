import fs from "fs/promises";
import path from "path";

const ROBOTS_URL = "https://books.toscrape.com/robots.txt";

const USER_AGENT =
  "FlyRankInternship-A9/1.0 (+https://github.com/your-username/polite-scraper)";

async function checkRobots() {
  try {
    console.log("Checking robots.txt...");

    const response = await fetch(ROBOTS_URL, {
      headers: {
        "User-Agent": USER_AGENT,
      },
      signal: AbortSignal.timeout(5000),
    });

    console.log(`Status: ${response.status}`);

    if (response.status === 200) {
      const text = await response.text();

      await fs.writeFile(
        path.join("cache", "robots.txt"),
        text,
        "utf-8"
      );

      console.log("robots.txt saved to cache/");
      console.log(text);
    } else {
      console.log("No robots file found");
    }
  } catch (error) {
    console.error("Error:", error.message);
  }
}

checkRobots();