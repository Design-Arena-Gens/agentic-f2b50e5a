# Agentic Affiliate

Automated affiliate marketing agent that researches trending products, prepares creatives/captions, shortens links, and publishes to Facebook, Instagram, Pinterest, and YouTube.

## Quick Start

1. Copy env file

```bash
cp .env.example .env
```

2. Fill the environment variables as needed. Minimum for discovery is `SERPAPI_KEY` to find Pinterest images and product URLs. For posting, provide the relevant access tokens and IDs.

3. Install and run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Environment Variables

- Discovery
  - `SERPAPI_KEY`: Google SerpAPI key for web/image discovery
- Link shortener
  - `BITLY_TOKEN`: Bitly token
- Amazon Product Advertising API
  - `AMAZON_PA_ACCESS_KEY`, `AMAZON_PA_SECRET`, `AMAZON_PARTNER_TAG`
- Flipkart Affiliate
  - `FLIPKART_AFFILIATE_TOKEN`
- Facebook/Instagram (Graph API)
  - `FACEBOOK_PAGE_TOKEN`, `FACEBOOK_PAGE_ID`, `INSTAGRAM_BUSINESS_ID`, `FACEBOOK_AD_ACCOUNT_ID`
- Pinterest
  - `PINTEREST_TOKEN`, `PINTEREST_BOARD_ID`
- YouTube (OAuth2 access token)
  - `YOUTUBE_ACCESS_TOKEN`

## Deploy to Vercel

Use the provided token:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-f2b50e5a
```

Then verify:

```bash
curl https://agentic-f2b50e5a.vercel.app
```
