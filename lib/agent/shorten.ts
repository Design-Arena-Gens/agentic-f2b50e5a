import axios from "axios";

export async function shortenLink(url: string, onLog: (m: string)=>void): Promise<string> {
  if (!process.env.BITLY_TOKEN) return url;
  try {
    const resp = await axios.post("https://api-ssl.bitly.com/v4/shorten", {
      long_url: url
    }, {
      headers: {
        Authorization: `Bearer ${process.env.BITLY_TOKEN}`,
        "Content-Type": "application/json"
      }
    });
    return resp.data?.link || url;
  } catch {
    onLog("Link shortener failed, using original");
    return url;
  }
}
