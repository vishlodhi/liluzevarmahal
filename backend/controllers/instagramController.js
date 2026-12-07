import { env } from "../config/env.js";
import { repository } from "../utils/repository.js";

let runtimeConfig = {
  igUserId: env.IG_USER_ID || "",
  igAccessToken: env.IG_ACCESS_TOKEN || ""
};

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

export async function getInstagramFeed(_req, res, next) {
  try {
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
        const savedPosts = await repository.getInstagramPosts();
        return res.json({
          mode: "fallback-on-error",
          connected: false,
          error: err.message,
          handle: "liluzevarmahal",
          posts: savedPosts
        });
      }
    }

    const savedPosts = await repository.getInstagramPosts();
    return res.json({
      mode: "curated",
      connected: false,
      handle: "liluzevarmahal",
      posts: savedPosts
    });
  } catch (err) {
    next(err);
  }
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

export async function addCuratedInstagramPost(req, res, next) {
  try {
    const { caption, mediaUrl, permalink, tag, imageType, mediaType } = req.body || {};
    if (!permalink && !caption) {
      return res.status(400).json({ error: "Instagram link or caption is required" });
    }
    const cleanLink = String(permalink || "https://www.instagram.com/liluzevarmahal/").trim();
    const isReel = cleanLink.includes("/reel/");

    const entry = {
      id: `ig-${Date.now()}`,
      caption:
        String(caption || "").trim() ||
        "New Arrival from @liluzevarmahal • 100% BIS Hallmark Gold & Silver (Dadri)",
      mediaType: mediaType || (isReel ? "VIDEO" : "IMAGE"),
      mediaUrl: String(mediaUrl || "").trim(),
      imageType: imageType || "necklace",
      permalink: cleanLink,
      tag: String(tag || "").trim() || (isReel ? "INSTAGRAM REEL" : "INSTAGRAM POST"),
      timestamp: new Date().toISOString()
    };

    const created = await repository.createInstagramPost(entry);
    return res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function deleteCuratedInstagramPost(req, res, next) {
  try {
    const deleted = await repository.deleteInstagramPost(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Instagram post not found" });
    return res.json({ deleted: req.params.id });
  } catch (err) {
    next(err);
  }
}
