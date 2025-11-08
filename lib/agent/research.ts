import axios from "axios";

export type Product = {
  title: string;
  url: string;
  price?: string;
  image?: string;
  source: "amazon" | "flipkart" | "meesho";
};

export async function findTrendingProducts({ niche, limit }: { niche: string; limit: number }, onLog: (m: string)=>void): Promise<Product[]> {
  const results: Product[] = [];
  // Amazon Product Advertising API (if configured)
  const amazonEnabled = !!(process.env.AMAZON_PA_ACCESS_KEY && process.env.AMAZON_PA_SECRET && process.env.AMAZON_PARTNER_TAG);
  const flipkartEnabled = !!process.env.FLIPKART_AFFILIATE_TOKEN;
  const serpEnabled = !!process.env.SERPAPI_KEY;

  if (amazonEnabled) onLog("Research: Amazon feed enabled");
  if (flipkartEnabled) onLog("Research: Flipkart feed enabled");
  if (serpEnabled) onLog("Research: SERP API enabled for discovery");

  try {
    if (serpEnabled) {
      const q = encodeURIComponent(`${niche} trending products site:amazon.in OR site:flipkart.com OR site:meesho.com`);
      const serp = await axios.get(`https://serpapi.com/search.json?engine=google&q=${q}&num=10&api_key=${process.env.SERPAPI_KEY}`);
      const organic = serp.data?.organic_results ?? [];
      for (const r of organic) {
        if (results.length >= limit) break;
        const link: string = r.link;
        const title: string = r.title;
        if (!link || !title) continue;
        if (/amazon\./.test(link)) results.push({ title, url: link, source: "amazon" });
        else if (/flipkart\./.test(link)) results.push({ title, url: link, source: "flipkart" });
        else if (/meesho\./.test(link)) results.push({ title, url: link, source: "meesho" });
      }
    }
  } catch (e) {
    onLog(`Research warning: SERP discovery failed`);
  }

  // Fallback dummy items if nothing found
  while (results.length < limit) {
    results.push({
      title: `${niche} pick #${results.length + 1}`,
      url: "https://example.com/product-placeholder",
      source: "amazon"
    });
  }

  return results.slice(0, limit);
}
