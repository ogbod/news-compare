export type Article = {
  outletId: string;
  title: string;
  link: string;
  description: string;
  pubDate: string; // ISO
  guid: string;
};

export type Cluster = {
  id: string;
  articles: Article[];
  centroid: number[]; // embedding
};

export type FramingAnalysis = {
  summary: string;           // neutral 1-2 sentence summary of the event
  commonFacts: string[];     // what everyone agrees on
  divergences: {
    outletId: string;
    angle: string;           // what this outlet emphasized
    tone: string;            // e.g. "alarmed", "measured", "celebratory"
    loadedTerms: string[];   // charged language used
    omissions: string;       // what they didn't mention (optional)
  }[];
  biasSpread: {
    leftView: string;        // how left-leaning outlets framed it
    centerView: string;
    rightView: string;
  };
};

export type Story = {
  id: string;
  headline: string;          // the event in neutral language
  outletCount: number;
  articles: Article[];
  framing: FramingAnalysis;
  firstSeen: string;
  lastUpdated: string;
};

export type FeedSnapshot = {
  generatedAt: string;
  stories: Story[];
};
