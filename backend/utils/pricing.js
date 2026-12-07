export function calculateProductPricing(product, rates) {
  const isSilver = product.metal === "Silver" || String(product.purity).includes("Silver");

  let basePer10g = rates.gold22kPer10g;
  if (product.purity === "24K") basePer10g = rates.gold24kPer10g;
  else if (product.purity === "18K") basePer10g = rates.gold18kPer10g;
  else if (isSilver) basePer10g = rates.silverPer10g;

  // ₹1,000 less per 10g applies on gold items; silver gets proportional showroom discount (₹50/10g)
  const discountPer10g = isSilver ? Math.min(50, Math.round(rates.silverPer10g * 0.05)) : Number(rates.discountPer10g ?? 1000);
  const effectivePer10g = Math.max(0, basePer10g - discountPer10g);

  const basePerGram = basePer10g / 10;
  const effectivePerGram = effectivePer10g / 10;

  const weight = Number(product.weightGrams || 0);
  const making = Number(product.makingChargePerGram || 0) * weight;
  const stones = Number(product.stoneCharge || 0);

  const marketSubtotal = Math.round(weight * basePerGram + making + stones);
  const offerSubtotal = Math.round(weight * effectivePerGram + making + stones);
  const gstMarket = Math.round(marketSubtotal * 0.03);
  const gstOffer = Math.round(offerSubtotal * 0.03);

  return {
    ratePer10g: basePer10g,
    effectiveRatePer10g: effectivePer10g,
    marketPrice: marketSubtotal + gstMarket,
    offerPrice: offerSubtotal + gstOffer,
    savings: Math.max(0, marketSubtotal + gstMarket - (offerSubtotal + gstOffer)),
    gstAmount: gstOffer
  };
}
