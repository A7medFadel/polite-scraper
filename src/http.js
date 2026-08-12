const USER_AGENT =
  "FlyRankInternship-A9/1.0 (+https://github.com/your-username/polite-scraper)";

const REQUEST_TIMEOUT_MS = 5000;
const MAX_RETRIES = 3;
const BASE_BACKOFF_MS = 500;

export const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function isRetryableStatus(status) {
  return status === 429 || status >= 500;
}

export async function fetchWithRetry(url) {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": USER_AGENT,
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      // Success
      if (response.ok) {
        return response;
      }

      // Non-retryable HTTP errors such as 404
      if (!isRetryableStatus(response.status)) {
        throw new Error(`HTTP ${response.status}`);
      }

      // Retryable HTTP error, but retries exhausted
      if (attempt === MAX_RETRIES) {
        throw new Error(
          `HTTP ${response.status} after ${MAX_RETRIES} retries`
        );
      }

      const backoff = BASE_BACKOFF_MS * 2 ** attempt;

      console.log(
        `Retryable HTTP ${response.status}. Retrying in ${backoff}ms...`
      );

      await delay(backoff);
    } catch (error) {
      // IMPORTANT:
      // Do not retry non-retryable HTTP errors such as 404.
      if (error.message.startsWith("HTTP ")) {
        const status = Number(
          error.message.replace("HTTP ", "").split(" ")[0]
        );

        if (!isRetryableStatus(status)) {
          throw error;
        }
      }

      // Retry only network/timeout errors.
      if (attempt === MAX_RETRIES) {
        throw error;
      }

      const backoff = BASE_BACKOFF_MS * 2 ** attempt;

      console.log(
        `Request failed: ${error.message}. Retrying in ${backoff}ms...`
      );

      await delay(backoff);
    }
  }

  throw new Error("Request failed");
}