import { calculateProductPricing } from "../utils/pricing.js";
import { repository } from "../utils/repository.js";

export async function listInquiries(_req, res, next) {
  try {
    const inquiries = await repository.getInquiries();
    res.json(inquiries);
  } catch (err) {
    next(err);
  }
}

export async function createInquiry(req, res, next) {
  try {
    const { customerName, phone, city, contactChannel, items, notes } = req.body || {};
    if (!customerName || !phone || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Customer name, phone, and at least one item are required." });
    }

    const [products, rates, existingInquiries] = await Promise.all([
      repository.getProducts(),
      repository.getRates(),
      repository.getInquiries()
    ]);

    let totalAmount = 0;
    const resolvedItems = items.map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      const qty = Math.max(1, Number(entry.quantity || 1));
      const pricing = product ? calculateProductPricing(product, rates) : null;
      const unitPrice = pricing ? pricing.offerPrice : Number(entry.estimatedPrice || 0);
      totalAmount += unitPrice * qty;
      return {
        productId: entry.productId,
        name: product ? product.name : entry.name || "Custom Jewellery Order",
        quantity: qty,
        weightGrams: product ? product.weightGrams : Number(entry.weightGrams || 0),
        purity: product ? product.purity : entry.purity || "22K",
        estimatedPrice: unitPrice
      };
    });

    const inquiry = {
      id: `LZM-${1000 + existingInquiries.length + 1}`,
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      city: String(city || "Dadri").trim(),
      contactChannel: contactChannel || "WhatsApp",
      items: resolvedItems,
      totalAmount,
      notes: String(notes || "").trim(),
      status: "New",
      createdAt: new Date().toISOString()
    };

    const created = await repository.createInquiry(inquiry);
    return res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function updateInquiry(req, res, next) {
  try {
    const updates = {};
    if (req.body.status) updates.status = req.body.status;
    if (req.body.notes !== undefined) updates.notes = req.body.notes;

    const updated = await repository.updateInquiry(req.params.id, updates);
    if (!updated) return res.status(404).json({ error: "Inquiry not found" });
    return res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteInquiry(req, res, next) {
  try {
    const deleted = await repository.deleteInquiry(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Inquiry not found" });
    return res.json({ deleted: req.params.id });
  } catch (err) {
    next(err);
  }
}
