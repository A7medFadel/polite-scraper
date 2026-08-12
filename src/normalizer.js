export function normalizePrice(priceText) {
  if (!priceText || typeof priceText !== "string") {
    throw new Error("Invalid price text");
  }

  const cleaned = priceText
    .replace("£", "")
    .trim();

  const price = Number(cleaned);

  if (!Number.isFinite(price)) {
    throw new Error(`Invalid price: ${priceText}`);
  }

  return price;
}

export function normalizeRecord(rawRecord) {
  return {
    ...rawRecord,
    price_gbp: normalizePrice(rawRecord.price_text),
  };
}