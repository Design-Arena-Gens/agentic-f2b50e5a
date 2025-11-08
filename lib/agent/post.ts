import axios from "axios";
import { Product } from "./research";

function makeHashtags(niche: string): string[] {
  const base = niche
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3);
  const set = new Set<string>([
    "#viral",
    "#trending",
    "#musthave",
    ...base.map(b => `#${b}`)
  ]);
  return Array.from(set).slice(0, 8);
}

function buildCaption(product: Product, niche: string, addHashtags: boolean, link: string) {
  const hashtags = addHashtags ? `\n\n${makeHashtags(niche).join(" ")}` : "";
  return `?? ${product.title}\n\nBest deal we found today.\nGrab yours here: ${link}${hashtags}`;
}

export async function fetchViralCreative(niche: string, onLog: (m: string)=>void): Promise<string | null> {
  // Use SerpAPI to get pinterest image if configured; otherwise return null
  if (!process.env.SERPAPI_KEY) return null;
  try {
    const q = encodeURIComponent(`${niche} pinterest ad`);
    const resp = await axios.get(`https://serpapi.com/search.json?engine=google&q=${q}&tbm=isch&ijn=0&num=10&api_key=${process.env.SERPAPI_KEY}`);
    const images = resp.data?.images_results ?? [];
    const first = images[0]?.original ?? images[0]?.thumbnail ?? null;
    return first || null;
  } catch {
    onLog("Creative warning: image discovery failed");
    return null;
  }
}

export async function buildPostAssets({ products, addHashtags }: { products: Product[]; addHashtags: boolean }, onLog: (m: string)=>void) {
  const niche = products[0]?.title || "deal";
  const creative = await fetchViralCreative(niche, onLog);
  const items = products.map((p, i) => ({
    product: p,
    captionTemplate: (link: string) => buildCaption(p, niche, addHashtags, link),
    imageUrl: creative || p.image || null
  }));
  return { niche, items };
}
