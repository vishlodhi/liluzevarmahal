import { calculateProductPricing } from "../utils/pricing.js";
import { repository } from "../utils/repository.js";
import { getFreshRates } from "./rateController.js";

const CATEGORY_LABELS = {
  "bis-hallmark": "100% BIS Hallmark",
  kadhe: "Kadhe",
  earrings: "Evergreen Earrings",
  "jodha-gold": "Jodha Gold",
  silver: "Pure Silver",
  festive: "Festive & Holi",
  "gents-ring": "Gents Ring"
};

export async function listProducts(req, res, next) {
  try {
    const [products, rates] = await Promise.all([repository.getProducts(), getFreshRates()]);
    let items = products.map((product) => ({
      ...product,
      pricing: calculateProductPricing(product, rates)
    }));

    const { category, purity, metal, search, featured } = req.query;
    if (category && category !== "all") items = items.filter((p) => p.category === category);
    if (purity && purity !== "all") items = items.filter((p) => p.purity === purity);
    if (metal && metal !== "all") items = items.filter((p) => p.metal === metal);
    if (featured === "true") items = items.filter((p) => p.featured);
    if (search) {
      const q = String(search).toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    res.json(items);
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req, res, next) {
  try {
    const [found, rates] = await Promise.all([repository.getProductById(req.params.id), repository.getRates()]);
    if (!found) return res.status(404).json({ error: "Product not found" });
    return res.json({ ...found, pricing: calculateProductPricing(found, rates) });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const body = req.body || {};
    if (!body.name || !body.weightGrams) {
      return res.status(400).json({ error: "Product name and weightGrams are required" });
    }

    const category = body.category || "bis-hallmark";
    const purity = body.purity || (category === "silver" ? "925 Silver" : "22K");
    const isSilver = category === "silver" || String(purity).includes("Silver");

    const newProduct = {
      id: `lzm-${Date.now().toString().slice(-5)}`,
      name: String(body.name).trim(),
      category,
      categoryLabel: body.categoryLabel || CATEGORY_LABELS[category] || "Hallmark Jewellery",
      metal: isSilver ? "Silver" : "Gold",
      purity,
      huid:
        body.huid ||
        (purity === "24K"
          ? "BIS-999-PURE"
          : purity === "18K"
          ? "BIS-750-HUID"
          : purity === "925 Silver"
          ? "SILVER-925-HALLMARK"
          : purity === "999 Silver"
          ? "SILVER-999-PURE"
          : "BIS-916-HUID"),
      weightGrams: Number(body.weightGrams),
      makingChargePerGram: Number(body.makingChargePerGram ?? (isSilver ? 45 : 600)),
      stoneCharge: Number(body.stoneCharge ?? 0),
      inStock: body.inStock !== false,
      featured: Boolean(body.featured),
      likes: Number(body.likes ?? 108),
      tag: body.tag || "New Arrival",
      imageType: body.imageType || (isSilver ? "silver-payal" : "necklace"),
      imageUrl: body.imageUrl || "",
      description:
        body.description || "100% BIS Hallmarked luxury craftsmanship from Lilu Zevar Mahal, Dadri."
    };

    const [created, rates] = await Promise.all([repository.createProduct(newProduct), repository.getRates()]);
    return res.status(201).json({ ...created, pricing: calculateProductPricing(created, rates) });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const updates = { ...req.body };
    delete updates.id;
    if (updates.weightGrams !== undefined) updates.weightGrams = Number(updates.weightGrams);
    if (updates.makingChargePerGram !== undefined) updates.makingChargePerGram = Number(updates.makingChargePerGram);
    if (updates.stoneCharge !== undefined) updates.stoneCharge = Number(updates.stoneCharge);

    const [updated, rates] = await Promise.all([
      repository.updateProduct(req.params.id, updates),
      repository.getRates()
    ]);
    if (!updated) return res.status(404).json({ error: "Product not found" });
    return res.json({ ...updated, pricing: calculateProductPricing(updated, rates) });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const deleted = await repository.deleteProduct(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Product not found" });
    return res.json({ deleted: req.params.id });
  } catch (err) {
    next(err);
  }
}

export async function likeProduct(req, res, next) {
  try {
    const updated = await repository.likeProduct(req.params.id);
    if (!updated) return res.status(404).json({ error: "Product not found" });
    return res.json({ id: updated.id, likes: updated.likes });
  } catch (err) {
    next(err);
  }
}
