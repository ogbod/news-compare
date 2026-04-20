// Bias scores: -5 (far left) to +5 (far right), 0 = center
// Reliability: 0-10 (higher = more reliable/fact-based)
// Sources: AllSides Media Bias Chart & Ad Fontes Media Bias Chart (as of 2024-2025)
// These are third-party ratings, not our judgments.

export type Outlet = {
  id: string;
  name: string;
  country: string;
  rssUrl: string;
  bias: number;      // -5 to +5
  reliability: number; // 0-10
  biasLabel: "Left" | "Lean Left" | "Center" | "Lean Right" | "Right";
  website: string;
};

export const OUTLETS: Outlet[] = [
  {
    id: "reuters",
    name: "Reuters",
    country: "UK/Global",
    rssUrl: "https://feeds.reuters.com/reuters/topNews",
    bias: 0,
    reliability: 9,
    biasLabel: "Center",
    website: "https://www.reuters.com",
  },
  {
    id: "ap",
    name: "Associated Press",
    country: "US/Global",
    rssUrl: "https://feeds.apnews.com/rss/apf-topnews",
    bias: 0,
    reliability: 9,
    biasLabel: "Center",
    website: "https://apnews.com",
  },
  {
    id: "bbc",
    name: "BBC News",
    country: "UK",
    rssUrl: "http://feeds.bbci.co.uk/news/world/rss.xml",
    bias: -1,
    reliability: 8.5,
    biasLabel: "Lean Left",
    website: "https://www.bbc.com/news",
  },
  {
    id: "guardian",
    name: "The Guardian",
    country: "UK",
    rssUrl: "https://www.theguardian.com/world/rss",
    bias: -2.5,
    reliability: 7.5,
    biasLabel: "Left",
    website: "https://www.theguardian.com",
  },
  {
    id: "nytimes",
    name: "The New York Times",
    country: "US",
    rssUrl: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
    bias: -2,
    reliability: 8,
    biasLabel: "Lean Left",
    website: "https://www.nytimes.com",
  },
  {
    id: "wsj",
    name: "Wall Street Journal",
    country: "US",
    rssUrl: "https://feeds.a.dj.com/rss/RSSWorldNews.xml",
    bias: 1.5,
    reliability: 8,
    biasLabel: "Lean Right",
    website: "https://www.wsj.com",
  },
  {
    id: "foxnews",
    name: "Fox News",
    country: "US",
    rssUrl: "https://moxie.foxnews.com/google-publisher/world.xml",
    bias: 3,
    reliability: 5.5,
    biasLabel: "Right",
    website: "https://www.foxnews.com",
  },
  {
    id: "aljazeera",
    name: "Al Jazeera English",
    country: "Qatar",
    rssUrl: "https://www.aljazeera.com/xml/rss/all.xml",
    bias: -1.5,
    reliability: 7,
    biasLabel: "Lean Left",
    website: "https://www.aljazeera.com",
  },
  {
    id: "dw",
    name: "Deutsche Welle",
    country: "Germany",
    rssUrl: "https://rss.dw.com/rdf/rss-en-world",
    bias: -0.5,
    reliability: 8,
    biasLabel: "Center",
    website: "https://www.dw.com",
  },
  {
    id: "bloomberg",
    name: "Bloomberg",
    country: "US",
    rssUrl: "https://feeds.bloomberg.com/politics/news.rss",
    bias: 0.5,
    reliability: 8.5,
    biasLabel: "Center",
    website: "https://www.bloomberg.com",
  },
];

export function getOutlet(id: string): Outlet | undefined {
  return OUTLETS.find((o) => o.id === id);
}
