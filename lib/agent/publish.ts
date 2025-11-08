import axios from "axios";

type Assets = {
  niche: string;
  items: Array<{ imageUrl: string | null; captionTemplate: (link: string)=>string }>
};

export async function publishToPlatforms({ assets, links, platforms }: { assets: Assets; links: string[]; platforms: { facebook: boolean; instagram: boolean; pinterest: boolean; youtube: boolean } }, onLog: (m: string)=>void) {
  const pairs = assets.items.map((it, i) => ({ asset: it, link: links[i % links.length] }));

  if (platforms.facebook) {
    await publishFacebook(pairs, onLog);
  }
  if (platforms.instagram) {
    await publishInstagram(pairs, onLog);
  }
  if (platforms.pinterest) {
    await publishPinterest(pairs, onLog);
  }
  if (platforms.youtube) {
    await publishYouTube(pairs, onLog);
  }
}

async function publishFacebook(pairs: Array<{asset: any; link: string}>, onLog: (m: string)=>void) {
  const token = process.env.FACEBOOK_PAGE_TOKEN;
  const pageId = process.env.FACEBOOK_PAGE_ID;
  if (!token || !pageId) {
    onLog("Facebook: skipped (missing FACEBOOK_PAGE_TOKEN/ID)");
    return;
  }
  for (const { asset, link } of pairs) {
    const message = asset.captionTemplate(link);
    try {
      await axios.post(`https://graph.facebook.com/v19.0/${pageId}/feed`, { message }, { params: { access_token: token } });
      onLog("Facebook: post created");
    } catch {
      onLog("Facebook: post failed");
    }
  }
}

async function publishInstagram(pairs: Array<{asset: any; link: string}>, onLog: (m: string)=>void) {
  const token = process.env.FACEBOOK_PAGE_TOKEN;
  const igBusinessId = process.env.INSTAGRAM_BUSINESS_ID;
  if (!token || !igBusinessId) {
    onLog("Instagram: skipped (missing INSTAGRAM_BUSINESS_ID/FACEBOOK_PAGE_TOKEN)");
    return;
  }
  for (const { asset, link } of pairs) {
    const caption = asset.captionTemplate(link);
    // For simplicity, publish text-only via a Story-like caption. Real image posting requires media container workflow.
    try {
      await axios.post(`https://graph.facebook.com/v19.0/${igBusinessId}/media`, { caption, image_url: asset.imageUrl || undefined }, { params: { access_token: token } });
      onLog("Instagram: media container created (check publishing status)");
    } catch {
      onLog("Instagram: creation failed");
    }
  }
}

async function publishPinterest(pairs: Array<{asset: any; link: string}>, onLog: (m: string)=>void) {
  const token = process.env.PINTEREST_TOKEN;
  const boardId = process.env.PINTEREST_BOARD_ID;
  if (!token || !boardId) {
    onLog("Pinterest: skipped (missing PINTEREST_TOKEN/BOARD_ID)");
    return;
  }
  for (const { asset, link } of pairs) {
    const note = asset.captionTemplate(link);
    try {
      await axios.post("https://api.pinterest.com/v5/pins", {
        board_id: boardId,
        title: note.slice(0, 90),
        description: note,
        link,
        media_source: asset.imageUrl ? { source_type: "image_url", url: asset.imageUrl } : undefined
      }, { headers: { Authorization: `Bearer ${token}` } });
      onLog("Pinterest: pin created");
    } catch {
      onLog("Pinterest: pin failed");
    }
  }
}

async function publishYouTube(pairs: Array<{asset: any; link: string}>, onLog: (m: string)=>void) {
  const token = process.env.YOUTUBE_ACCESS_TOKEN;
  if (!token) {
    onLog("YouTube: skipped (missing YOUTUBE_ACCESS_TOKEN)");
    return;
  }
  for (const { asset, link } of pairs) {
    onLog("YouTube: upload flow not implemented in demo");
    // Implement upload via YouTube Data API v3 (videos.insert) with OAuth2 if token available.
  }
}
