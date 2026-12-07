import { repository } from "../utils/repository.js";

export async function getRates(_req, res, next) {
  try {
    const rates = await repository.getRates();
    res.json(rates);
  } catch (err) {
    next(err);
  }
}

export async function updateRates(req, res, next) {
  try {
    const { gold24kPer10g, gold22kPer10g, gold18kPer10g, silverPer10g, discountPer10g, note } = req.body || {};
    const updates = {};
    if (gold24kPer10g !== undefined) updates.gold24kPer10g = Number(gold24kPer10g);
    if (gold22kPer10g !== undefined) updates.gold22kPer10g = Number(gold22kPer10g);
    if (gold18kPer10g !== undefined) updates.gold18kPer10g = Number(gold18kPer10g);
    if (silverPer10g !== undefined) updates.silverPer10g = Number(silverPer10g);
    if (discountPer10g !== undefined) {
      updates.discountPer10g = Number(discountPer10g);
      await repository.updateStore({ discountPer10g: Number(discountPer10g) });
    }
    if (note !== undefined) updates.note = String(note);

    const updated = await repository.updateRates(updates);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}
