import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isMongoConnected } from "../config/db.js";
import {
  INITIAL_HIGHLIGHTS,
  INITIAL_INQUIRIES,
  INITIAL_PRODUCTS,
  INITIAL_RATES,
  INITIAL_STORE
} from "../data/seed.js";
import { Inquiry } from "../models/Inquiry.js";
import { InstagramPost } from "../models/InstagramPost.js";
import { Product } from "../models/Product.js";
import { Rate } from "../models/Rate.js";
import { Store } from "../models/Store.js";

const DEFAULT_IG_POSTS = [
  {
    id: "ig-dfyqemmp6ns",
    caption: "Lilu Zevar Mahal (@liluzevarmahal) • 100% BIS Hallmark Gold & Pure Silver Jewellery • Dadri",
    mediaType: "IMAGE",
    imageType: "necklace",
    mediaUrl: "",
    permalink: "https://www.instagram.com/p/DfYqemMP6Ns/",
    tag: "FEATURED POST",
    timestamp: new Date().toISOString()
  },
  {
    id: "ig-1",
    caption: "100% BIS 916 Hallmark Bridal Sets • Flat ₹1,000 Less on Today's Gold Rate + Free Gift on Festive Booking! Call 84332 11577 (Dadri).",
    mediaType: "VIDEO",
    imageType: "necklace",
    mediaUrl: "",
    permalink: "https://www.instagram.com/liluzevarmahal/",
    tag: "FREE GIFT REEL",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString()
  },
  {
    id: "ig-2",
    caption: "Jodha Gold Heritage Choker & Jadau Collection — Crafted in pure 22K gold at Lilu Zevar Mahal, Dadri.",
    mediaType: "IMAGE",
    imageType: "jodha",
    mediaUrl: "",
    permalink: "https://www.instagram.com/liluzevarmahal/",
    tag: "JODHA GOLD",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
  },
  {
    id: "ig-3",
    caption: "Evergreen Ruby & 22K Gold Square Studs — Everyday royal elegance. DM @liluzevarmahal or WhatsApp 84332 11577 to order.",
    mediaType: "IMAGE",
    imageType: "earrings",
    mediaUrl: "",
    permalink: "https://www.instagram.com/liluzevarmahal/",
    tag: "EVERGREEN",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString()
  },
  {
    id: "ig-4",
    caption: "New Arrival: Heavy 22K Gold Kadhe & Gents Signet Rings — 100% HUID certified purity in Dadri.",
    mediaType: "VIDEO",
    imageType: "kadhe",
    mediaUrl: "",
    permalink: "https://www.instagram.com/liluzevarmahal/",
    tag: "KADHE REEL",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString()
  }
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JSON_DB_PATH = path.join(__dirname, "..", "data", "store.json");

function ensureJsonFile() {
  const dir = path.dirname(JSON_DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(JSON_DB_PATH)) {
    fs.writeFileSync(
      JSON_DB_PATH,
      JSON.stringify(
        {
          store: INITIAL_STORE,
          rates: INITIAL_RATES,
          highlights: INITIAL_HIGHLIGHTS,
          products: INITIAL_PRODUCTS,
          inquiries: INITIAL_INQUIRIES,
          instagramPosts: DEFAULT_IG_POSTS
        },
        null,
        2
      ),
      "utf-8"
    );
  }
}

function readJson() {
  ensureJsonFile();
  return JSON.parse(fs.readFileSync(JSON_DB_PATH, "utf-8"));
}

function writeJson(data) {
  ensureJsonFile();
  fs.writeFileSync(JSON_DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  return data;
}

export async function ensureSeededData() {
  if (isMongoConnected()) {
    const storeCount = await Store.countDocuments();
    if (storeCount === 0) await Store.create(INITIAL_STORE);

    const rateCount = await Rate.countDocuments();
    if (rateCount === 0) await Rate.create(INITIAL_RATES);

    const prodCount = await Product.countDocuments();
    if (prodCount === 0) await Product.insertMany(INITIAL_PRODUCTS);

    const inqCount = await Inquiry.countDocuments();
    if (inqCount === 0) await Inquiry.insertMany(INITIAL_INQUIRIES);

    const igCount = await InstagramPost.countDocuments();
    if (igCount === 0) await InstagramPost.insertMany(DEFAULT_IG_POSTS);
    return;
  }
  ensureJsonFile();
}

export const repository = {
  async getStore() {
    if (isMongoConnected()) {
      return (await Store.findOne({ key: "primary" }).lean()) || INITIAL_STORE;
    }
    return readJson().store;
  },

  async updateStore(updates) {
    if (isMongoConnected()) {
      const updated = await Store.findOneAndUpdate({ key: "primary" }, { $set: updates }, { new: true, upsert: true }).lean();
      return updated;
    }
    const db = readJson();
    db.store = { ...db.store, ...updates };
    writeJson(db);
    return db.store;
  },

  async getHighlights() {
    return INITIAL_HIGHLIGHTS;
  },

  async getRates() {
    if (isMongoConnected()) {
      return (await Rate.findOne({ key: "live" }).lean()) || INITIAL_RATES;
    }
    return readJson().rates;
  },

  async updateRates(updates) {
    const payload = { ...updates, updatedAt: new Date().toISOString() };
    if (isMongoConnected()) {
      return await Rate.findOneAndUpdate({ key: "live" }, { $set: payload }, { new: true, upsert: true }).lean();
    }
    const db = readJson();
    db.rates = { ...db.rates, ...payload };
    if (updates.discountPer10g !== undefined) {
      db.store.discountPer10g = Number(updates.discountPer10g);
    }
    writeJson(db);
    return db.rates;
  },

  async getProducts() {
    if (isMongoConnected()) {
      return await Product.find({}).sort({ createdAt: -1 }).lean();
    }
    return readJson().products;
  },

  async getProductById(id) {
    if (isMongoConnected()) {
      return await Product.findOne({ id }).lean();
    }
    return readJson().products.find((p) => p.id === id) || null;
  },

  async createProduct(productData) {
    if (isMongoConnected()) {
      const doc = await Product.create(productData);
      return doc.toObject();
    }
    const db = readJson();
    db.products.unshift(productData);
    writeJson(db);
    return productData;
  },

  async updateProduct(id, updates) {
    if (isMongoConnected()) {
      return await Product.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    }
    const db = readJson();
    const index = db.products.findIndex((p) => p.id === id);
    if (index === -1) return null;
    db.products[index] = { ...db.products[index], ...updates, id };
    writeJson(db);
    return db.products[index];
  },

  async deleteProduct(id) {
    if (isMongoConnected()) {
      const res = await Product.findOneAndDelete({ id }).lean();
      return Boolean(res);
    }
    const db = readJson();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    if (db.products.length === before) return false;
    writeJson(db);
    return true;
  },

  async likeProduct(id) {
    if (isMongoConnected()) {
      return await Product.findOneAndUpdate({ id }, { $inc: { likes: 1 } }, { new: true }).lean();
    }
    const db = readJson();
    const product = db.products.find((p) => p.id === id);
    if (!product) return null;
    product.likes = (product.likes || 0) + 1;
    writeJson(db);
    return product;
  },

  async getInquiries() {
    if (isMongoConnected()) {
      return await Inquiry.find({}).sort({ createdAt: -1 }).lean();
    }
    return readJson().inquiries;
  },

  async createInquiry(inquiryData) {
    if (isMongoConnected()) {
      const doc = await Inquiry.create(inquiryData);
      return doc.toObject();
    }
    const db = readJson();
    db.inquiries.unshift(inquiryData);
    writeJson(db);
    return inquiryData;
  },

  async updateInquiry(id, updates) {
    if (isMongoConnected()) {
      return await Inquiry.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    }
    const db = readJson();
    const inquiry = db.inquiries.find((i) => i.id === id);
    if (!inquiry) return null;
    Object.assign(inquiry, updates);
    writeJson(db);
    return inquiry;
  },

  async deleteInquiry(id) {
    if (isMongoConnected()) {
      const res = await Inquiry.findOneAndDelete({ id }).lean();
      return Boolean(res);
    }
    const db = readJson();
    const before = db.inquiries.length;
    db.inquiries = db.inquiries.filter((i) => i.id !== id);
    if (db.inquiries.length === before) return false;
    writeJson(db);
    return true;
  },

  async getInstagramPosts() {
    if (isMongoConnected()) {
      const list = await InstagramPost.find({}).sort({ timestamp: -1 }).lean();
      return list.length > 0 ? list : DEFAULT_IG_POSTS;
    }
    const db = readJson();
    return db.instagramPosts || DEFAULT_IG_POSTS;
  },

  async createInstagramPost(postData) {
    if (isMongoConnected()) {
      const doc = await InstagramPost.create(postData);
      return doc.toObject();
    }
    const db = readJson();
    db.instagramPosts = [postData, ...(db.instagramPosts || DEFAULT_IG_POSTS)];
    writeJson(db);
    return postData;
  },

  async deleteInstagramPost(id) {
    if (isMongoConnected()) {
      const res = await InstagramPost.findOneAndDelete({ id }).lean();
      return Boolean(res);
    }
    const db = readJson();
    const list = db.instagramPosts || DEFAULT_IG_POSTS;
    const next = list.filter((p) => p.id !== id);
    if (next.length === list.length) return false;
    db.instagramPosts = next;
    writeJson(db);
    return true;
  }
};
