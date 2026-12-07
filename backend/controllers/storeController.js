import { isMongoConnected } from "../config/db.js";
import { repository } from "../utils/repository.js";
import { getFreshRates } from "./rateController.js";

export async function getStorefrontSummary(_req, res, next) {
  try {
    const [store, rates, highlights, products, inquiries] = await Promise.all([
      repository.getStore(),
      getFreshRates(),
      repository.getHighlights(),
      repository.getProducts(),
      repository.getInquiries()
    ]);

    res.json({
      store,
      rates,
      highlights,
      dbMode: isMongoConnected() ? "mongodb" : "json-fallback",
      stats: {
        totalProducts: products.length,
        inStockCount: products.filter((p) => p.inStock).length,
        totalInquiries: inquiries.length,
        newInquiries: inquiries.filter((i) => i.status === "New").length
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateStoreProfile(req, res, next) {
  try {
    const allowed = [
      "brandName",
      "handle",
      "tagline",
      "promoHighlight",
      "discountPer10g",
      "phone",
      "whatsapp",
      "instagramUrl",
      "youtubeUrl",
      "freeGiftBanner",
      "address",
      "city",
      "timings",
      "bioLines"
    ];

    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const store = await repository.updateStore(updates);
    let rates = await repository.getRates();
    if (req.body.discountPer10g !== undefined) {
      rates = await repository.updateRates({ discountPer10g: Number(req.body.discountPer10g) });
    }

    res.json({ store, rates });
  } catch (err) {
    next(err);
  }
}
