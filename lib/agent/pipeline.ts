import { z } from "zod";
import { findTrendingProducts } from "./research";
import { buildPostAssets } from "./post";
import { shortenLink } from "./shorten";
import { publishToPlatforms } from "./publish";

export const PipelineConfig = z.object({
  niche: z.string().min(1),
  maxProducts: z.number().min(1).max(10).default(3),
  platforms: z.object({
    facebook: z.boolean().default(false),
    instagram: z.boolean().default(false),
    pinterest: z.boolean().default(false),
    youtube: z.boolean().default(false),
  }),
  addHashtags: z.boolean().default(true),
  linkShortener: z.enum(["none","bitly"]).default("bitly"),
  affiliateLinks: z.array(z.string()).optional()
});

export type PipelineConfigType = z.infer<typeof PipelineConfig>;

export async function runPipeline({ runId, config, onLog }: { runId: string; config: any; onLog: (m: string)=>void }) {
  const cfg = PipelineConfig.parse(config);
  const start = Date.now();
  onLog(`Run ${runId} started for niche: ${cfg.niche}`);

  // 1) Discover trending products
  onLog("Research: discovering trending products...");
  const products = await findTrendingProducts({ niche: cfg.niche, limit: cfg.maxProducts }, onLog);
  if (products.length === 0) {
    onLog("No products found. Stopping.");
    return;
  }

  // map affiliate links if any
  const links = cfg.affiliateLinks && cfg.affiliateLinks.length > 0
    ? cfg.affiliateLinks
    : products.map(p => p.url);

  // 2) Create post assets (caption, hashtags, image source)
  onLog("Content: preparing creatives and captions...");
  const assets = await buildPostAssets({ products, addHashtags: cfg.addHashtags }, onLog);

  // 3) Shorten links if enabled
  onLog(`Links: applying shortener = ${cfg.linkShortener}`);
  const finalLinks: string[] = [];
  for (const url of links) {
    if (cfg.linkShortener === "bitly") {
      finalLinks.push(await shortenLink(url, onLog));
    } else {
      finalLinks.push(url);
    }
  }

  // 4) Publish
  onLog("Publish: posting to selected platforms...");
  await publishToPlatforms({
    assets,
    links: finalLinks,
    platforms: cfg.platforms
  }, onLog);

  onLog(`Completed in ${(Date.now()-start)/1000}s`);
}
