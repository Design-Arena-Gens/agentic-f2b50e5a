"use client";
import React, { useMemo, useState } from "react";
import { runAgent } from "@/lib/ui/runAgent";

const defaultConfig = {
  niche: "home decor",
  maxProducts: 3,
  platforms: {
    facebook: true,
    instagram: true,
    pinterest: true,
    youtube: false,
  },
  addHashtags: true,
  linkShortener: "bitly",
};

export default function Page() {
  const [config, setConfig] = useState(defaultConfig);
  const [affiliateLinks, setAffiliateLinks] = useState<string>("");
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<string>("");
  const [lastRunId, setLastRunId] = useState<string | null>(null);

  const platformsSelected = useMemo(() => Object.entries(config.platforms).filter(([,v]) => v).map(([k]) => k).join(", "), [config]);

  const updateLog = (line: string) => setLogs(prev => `${prev}${prev ? "\n" : ""}${line}`);

  async function onRun() {
    setIsRunning(true);
    setLogs("");
    try {
      updateLog("Starting agent run...");
      const res = await runAgent({
        niche: config.niche,
        maxProducts: config.maxProducts,
        platforms: config.platforms,
        addHashtags: config.addHashtags,
        linkShortener: config.linkShortener,
        affiliateLinks: affiliateLinks.split(/\n|,/).map(s => s.trim()).filter(Boolean),
      }, (evt) => {
        if (evt.type === "log") updateLog(evt.message);
        if (evt.type === "runId") setLastRunId(evt.runId);
      });
      updateLog("\nDONE ?");
    } catch (e: any) {
      updateLog(`Error: ${e?.message || "Unknown error"}`);
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <div className="grid">
      <section className="card">
        <h2>Agent Configuration</h2>
        <div className="row" style={{justifyContent:"space-between"}}>
          <div className="badge">Selected: {platformsSelected || "none"}</div>
        </div>
        <div style={{height:12}} />
        <label className="label">Niche / Keywords</label>
        <input className="input" value={config.niche} onChange={e=>setConfig({...config, niche: e.target.value})} placeholder="e.g. kitchen gadgets, beauty, fitness" />
        <div style={{height:12}} />
        <label className="label">Max Products Per Run</label>
        <input type="number" className="input" min={1} max={10} value={config.maxProducts} onChange={e=>setConfig({...config, maxProducts: Number(e.target.value)})} />
        <div style={{height:12}} />
        <label className="label">Affiliate Links (optional, one per line)</label>
        <textarea className="textarea" value={affiliateLinks} onChange={e=>setAffiliateLinks(e.target.value)} placeholder="https://amzn.to/xxxxx\nhttps://dl.flipkart.com/s/xxxxx\nhttps://meesho.com/link/xxxxx"/>
        <div style={{height:12}} />
        <div className="row">
          <div className="switch">
            <input id="fb" type="checkbox" checked={config.platforms.facebook} onChange={e=>setConfig({...config, platforms:{...config.platforms, facebook: e.target.checked}})} />
            <label htmlFor="fb">Facebook</label>
          </div>
          <div className="switch">
            <input id="ig" type="checkbox" checked={config.platforms.instagram} onChange={e=>setConfig({...config, platforms:{...config.platforms, instagram: e.target.checked}})} />
            <label htmlFor="ig">Instagram</label>
          </div>
          <div className="switch">
            <input id="pt" type="checkbox" checked={config.platforms.pinterest} onChange={e=>setConfig({...config, platforms:{...config.platforms, pinterest: e.target.checked}})} />
            <label htmlFor="pt">Pinterest</label>
          </div>
          <div className="switch">
            <input id="yt" type="checkbox" checked={config.platforms.youtube} onChange={e=>setConfig({...config, platforms:{...config.platforms, youtube: e.target.checked}})} />
            <label htmlFor="yt">YouTube</label>
          </div>
        </div>
        <div style={{height:12}} />
        <div className="row">
          <label className="label" style={{margin:0}}>Hashtags</label>
          <input id="hashtags" type="checkbox" checked={config.addHashtags} onChange={e=>setConfig({...config, addHashtags: e.target.checked})} />
          <label htmlFor="hashtags">Add niche hashtags automatically</label>
        </div>
        <div style={{height:12}} />
        <label className="label">Link Shortener</label>
        <select className="select" value={config.linkShortener} onChange={e=>setConfig({...config, linkShortener:e.target.value as any})}>
          <option value="none">None</option>
          <option value="bitly">Bitly</option>
        </select>
        <div style={{height:16}} />
        <button className="button" disabled={isRunning} onClick={onRun}>{isRunning ? "Running..." : "Run Agent"}</button>
        {lastRunId && (
          <span className="badge" style={{marginLeft:12}}>Run: {lastRunId.slice(0,8)}</span>
        )}
      </section>
      <section className="card">
        <h2>Logs</h2>
        <div className="log" aria-live="polite">{logs || "No logs yet"}</div>
      </section>
    </div>
  );
}
