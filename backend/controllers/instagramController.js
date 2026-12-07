import { env } from "../config/env.js";

const DEFAULT_IG_POSTS = [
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

let runtimeConfig = {
  igUserId: env.IG_USER_ID || "",
  igAccessToken: env.IG_ACCESS_TOKEN || ""
};

let customPosts = [...DEFAULT_IG_POSTS];

async function fetchMetaGraphPosts(igUserId, accessToken) {
  const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media?fields=${fields}&limit=8&access_token=${encodeURIComponent(accessToken)}`;
  const res = await fetch(url);
  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Instagram Graph API error (${res.status}): ${errBody}`);
  }
  const json = await res.json();
  return (json.data || []).map((post) => ({
    id: post.id,
    caption: post.caption || "Lilu Zevar Mahal • 100% BIS Hallmark Jewellery",
    mediaType: post.media_type || "IMAGE",
    mediaUrl: post.media_type === "VIDEO" ? post.thumbnail_url || post.media_url : post.media_url,
    imageType: "necklace",
    permalink: post.permalink || "https://www.instagram.com/liluzevarmahal/",
    tag: post.media_type === "VIDEO" ? "INSTAGRAM REEL" : "INSTAGRAM POST",
    timestamp: post.timestamp || new Date().toISOString()
  }));
}

export async function getInstagramFeed(_req, res) {
  const userId = runtimeConfig.igUserId || env.IG_USER_ID;
  const token = runtimeConfig.igAccessToken || env.IG_ACCESS_TOKEN;

  if (userId && token) {
    try {
      const livePosts = await fetchMetaGraphPosts(userId, token);
      return res.json({
        mode: "meta-graph-api",
        connected: true,
        handle: "liluzevarmahal",
        posts: livePosts
      });
    } catch (err) {
      return res.json({
        mode: "fallback-on-error",
        connected: false,
        error: err.message,
        handle: "liluzevarmahal",
        posts: customPosts
      });
    }
  }

  return res.json({
    mode: "curated",
    connected: false,
    handle: "liluzevarmahal",
    posts: customPosts
  });
}

export async function updateInstagramConfig(req, res) {
  const { igUserId, igAccessToken } = req.body || {};
  if (igUserId !== undefined) runtimeConfig.igUserId = String(igUserId).trim();
  if (igAccessToken !== undefined) runtimeConfig.igAccessToken = String(igAccessToken).trim();
  return res.json({
    connected: Boolean(runtimeConfig.igUserId && runtimeConfig.igAccessToken),
    igUserId: runtimeConfig.igUserId
  });
}

export async function addCuratedInstagramPost(req, res) {
  const { caption, mediaUrl, permalink, tag, imageType } = req.body || {};
  if (!caption) return res.status(400).json({ error: "Caption is required" });
  const entry = {
    id: `ig-${Date.now()}`,
    caption: String(caption).trim(),
    mediaType: "IMAGE",
    mediaUrl: String(mediaUrl || "").trim(),
    imageType: imageType || "necklace",
    permalink: String(permalink || "https://www.instagram.com/liluzevarmahal/").trim(),
    tag: tag || "NEW POST",
    timestamp: new Date().toISOString()
  };
  customPosts.unshift(entry);
  return res.status(201).json(entry);
}
