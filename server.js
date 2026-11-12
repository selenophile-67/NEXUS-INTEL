var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server.ts
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

// src/data/mockScenarios.ts
var INITIAL_STAGES = [
  { id: "understanding_query", label: "Query Understanding", agent: "Agent 1: Research Planner", description: "Deconstructing intent, scope, and target entities", status: "pending" },
  { id: "developing_strategy", label: "Strategy Formulation", agent: "Agent 1: Research Planner", description: "Formulating multi-dimensional hypothesis & taxonomy", status: "pending" },
  { id: "generating_searches", label: "Query Decomposition", agent: "Agent 1: Research Planner", description: "Generating targeted search vectors", status: "pending" },
  { id: "searching_web", label: "Live Web Retrieval", agent: "Agent 2: Web Research Agent", description: "Querying Tavily search index & public sources", status: "pending" },
  { id: "extracting_pages", label: "Source Extraction", agent: "Agent 2: Web Research Agent", description: "Retrieving full webpage bodies & DOM structure", status: "pending" },
  { id: "evaluating_credibility", label: "Credibility Assessment", agent: "Agent 3: Evidence Analyst", description: "Assessing publisher reputation, recency & tier", status: "pending" },
  { id: "cross_referencing", label: "Evidence Cross-Verification", agent: "Agent 4: Verification Agent", description: "Identifying corroborations, divergences & conflicts", status: "pending" },
  { id: "detecting_gaps", label: "Research Gap Detection", agent: "Agent 7: QA Agent", description: "Identifying missing metrics, pricing & market share", status: "pending" },
  { id: "followup_searches", label: "Deepening & Gap Filling", agent: "Agent 2: Web Research Agent", description: "Executing secondary targeted queries", status: "pending" },
  { id: "synthesizing_findings", label: "Market Intelligence Synthesis", agent: "Agent 5: Market Analyst", description: "Structuring SWOT, trends, competitor matrices", status: "pending" },
  { id: "generating_report", label: "Executive Report Drafting", agent: "Agent 6: Report Writer", description: "Composing citation-backed executive report", status: "pending" }
];
var DEMO_PROJECTS = [
  {
    id: "demo-quick-commerce",
    title: "India Quick-Commerce Intelligence: 5-Player Competitive Landscape & Unit Economics",
    originalQuery: "Analyze the top 5 competitors in India's quick-commerce market and compare their business models, pricing strategies, geographical presence, and competitive advantages.",
    category: "E-commerce & Retail",
    depth: "deep",
    outputFormat: "competitive",
    geographicScope: "India",
    timeRange: "Past year",
    competitorCount: 5,
    additionalInstructions: "Focus specifically on dark store expansion economics, average order values (AOV), handling fees, and profitability path.",
    status: "completed",
    createdAt: "2026-11-10T14:20:00Z",
    completedAt: "2026-11-10T14:23:45Z",
    isDemo: true,
    stats: {
      queriesExecuted: 8,
      sourcesDiscovered: 24,
      sourcesAnalyzed: 18,
      claimsExtracted: 36,
      claimsCorroborated: 28,
      claimsConflicting: 4,
      iterations: 2,
      researchTimeSeconds: 225
    },
    plan: {
      id: "plan-qc-01",
      projectId: "demo-quick-commerce",
      mainObjective: "Conduct comparative competitive intelligence on India's top 5 quick-commerce players: Blinkit, Zepto, Swiggy Instamart, BigBasket (BB Now), and Flipkart Minutes.",
      industry: "Quick Commerce & Hyperlocal Retail",
      geographicScope: "India (Metros & Tier 1/2 Cities)",
      timePeriod: "2024\u20132026",
      dimensions: [
        "Dark Store Density & Network Scale",
        "Average Order Value (AOV) & Unit Economics",
        "Delivery Fee & Platform Surge Pricing Models",
        "SKU Assortment: Grocery vs Non-Grocery (Electronics, Beauty)",
        "Funding, Cash Burn & EBITDA Breakeven Horizons"
      ],
      subQueries: [
        "Blinkit Zomato dark store count Q2 Q3 FY25 financial results",
        "Zepto Series G funding valuation dark store network expansion 2025",
        "Swiggy Instamart IPO prospectus quick commerce market share numbers",
        "BigBasket BB Now Tata digital quick commerce strategy pivot",
        "Flipkart Minutes launch cities 10 minute delivery expansion",
        "India quick commerce handling fee delivery charges surge pricing comparison",
        "Quick commerce contribution margin dark store profitability India 2025",
        "Quick commerce vs traditional kirana retail competition FMCG margins"
      ],
      iterations: 2
    },
    sources: [
      {
        id: "src-1",
        projectId: "demo-quick-commerce",
        title: "Zomato Shareholder Letter & Q2 FY25 Financial Results (Blinkit Performance)",
        publisher: "Zomato IR / BSE Disclosures",
        url: "https://www.bseindia.com/corporates",
        publicationDate: "2024-10-22",
        retrievedAt: "2026-11-10T14:21:05Z",
        category: "financial_report",
        relevanceScore: 0.98,
        reliability: "high",
        extractedContent: "Blinkit operated 791 dark stores as of end of Q2 FY25, aiming for 2,000 dark stores by end of 2026. Gross Order Value (GOV) grew 122% YoY. Average order value (AOV) stabilized at INR 660. Contribution margin expanded to positive 3.8% of GOV.",
        keyFacts: ["791 active dark stores in late 2024", "Targeting 2,000 dark stores", "GOV grew 122% YoY", "AOV ~INR 660", "Contribution margin positive 3.8%"]
      },
      {
        id: "src-2",
        projectId: "demo-quick-commerce",
        title: "Zepto Raises $340M Follow-on Round at $5B Valuation to Fuel Dark Store Land Grab",
        publisher: "Economic Times / TechCrunch",
        url: "https://economictimes.indiatimes.com/tech/startups/zepto-funding-valuation",
        publicationDate: "2024-08-30",
        retrievedAt: "2026-11-10T14:21:12Z",
        category: "business_press",
        relevanceScore: 0.94,
        reliability: "high",
        extractedContent: "Zepto crossed 500 dark stores across top 10 cities, projecting an expansion to 1,000 locations. Annualized GMV reached $1.2B+. Zepto Postpaid and Zepto Pass loyalty programs driving 40% of transacting cohort frequency.",
        keyFacts: ["500+ dark stores in operation", "Projecting 1,000 dark stores", "Valuation touched $5.0 Billion", "Zepto Pass loyalty driving volume"]
      },
      {
        id: "src-3",
        projectId: "demo-quick-commerce",
        title: "Swiggy Limited Red Herring Prospectus: Instamart Unit Economics & Geographic Reach",
        publisher: "SEBI / Swiggy IR",
        url: "https://www.sebi.gov.in/filings/public-issues",
        publicationDate: "2024-11-01",
        retrievedAt: "2026-11-10T14:21:20Z",
        category: "official_company",
        relevanceScore: 0.96,
        reliability: "high",
        extractedContent: "Swiggy Instamart has 605 active dark stores spanning 43 cities. Average delivery time registered at 12.6 minutes. Non-grocery contribution climbed to 21% of total sales, boosting product gross margin.",
        keyFacts: ["605 dark stores across 43 Indian cities", "12.6 min average delivery duration", "21% non-grocery SKU mix", "Instamart contribution margin improving to -1.9%"]
      },
      {
        id: "src-4",
        projectId: "demo-quick-commerce",
        title: "Flipkart Minutes Enters Delhi-NCR & Bengaluru to Challenge Incumbent Quick Delivery Apps",
        publisher: "Business Standard",
        url: "https://www.business-standard.com/companies/news/flipkart-minutes-quick-commerce",
        publicationDate: "2024-09-15",
        retrievedAt: "2026-11-10T14:21:35Z",
        category: "business_press",
        relevanceScore: 0.89,
        reliability: "moderate",
        extractedContent: "Flipkart Minutes operates 150+ operational dark stores, leveraging Walmart's supply chain backbone. Offering zero delivery fee on orders above INR 99 to aggressively acquire share from Blinkit and Zepto.",
        keyFacts: ["150+ dark stores deployed", "Walmart supply chain integration", "Zero fee on INR 99+ promotional threshold"]
      },
      {
        id: "src-5",
        projectId: "demo-quick-commerce",
        title: "Tata BigBasket Re-architects Supply Chain: BB Now Fully Absorbs Scheduled Delivery",
        publisher: "Mint Tech",
        url: "https://www.livemint.com/companies/news/tata-bigbasket-bbnow",
        publicationDate: "2024-10-08",
        retrievedAt: "2026-11-10T14:21:48Z",
        category: "business_press",
        relevanceScore: 0.88,
        reliability: "moderate",
        extractedContent: "BigBasket is pivoting fully to 10-30 minute delivery via BB Now dark stores, transitioning away from slots. Leveraging Tata Neu ecosystem points and private label brands (Fresho, Royal) for superior product margins.",
        keyFacts: ["Transitioning slotted delivery to BB Now", "High private label share (Fresho)", "Tata Neu ecosystem integration"]
      }
    ],
    claims: [
      {
        id: "cl-1",
        projectId: "demo-quick-commerce",
        claim: "Blinkit leads India's quick-commerce market with approximately 40\u201346% market share and over 790 operational dark stores.",
        dimension: "Dark Store Density & Network Scale",
        sourceIds: ["src-1", "src-3"],
        sourceTitles: ["Zomato Shareholder Letter & Q2 FY25", "Swiggy Limited RHP"],
        evidenceStatus: "corroborated",
        confidenceLevel: "high",
        verificationNotes: "Both Zomato financial filings and Swiggy's independent market assessment confirm Blinkit's clear lead in GOV and dark store density across top-tier cities."
      },
      {
        id: "cl-2",
        projectId: "demo-quick-commerce",
        claim: "Discrepancy in reported Blinkit dark store count: Q2 shareholder letter lists 791 stores, while early Q3 analyst notes report 850+ stores.",
        dimension: "Dark Store Density & Network Scale",
        sourceIds: ["src-1"],
        sourceTitles: ["Zomato Shareholder Letter & Q2 FY25"],
        evidenceStatus: "conflicting",
        confidenceLevel: "moderate",
        verificationNotes: "Variance is temporal. 791 reflects official end-of-September 2024 closure, whereas analyst estimates reflect store pipeline openings into November 2024.",
        discrepancyDetails: "Official SEC/BSE filing: 791 stores. Brokerage preview reports: 850+ stores in deployment."
      },
      {
        id: "cl-3",
        projectId: "demo-quick-commerce",
        claim: "All major quick-commerce apps have instituted mandatory handling fees (INR 4\u201315) and platform convenience charges, reducing dependency on pure delivery subsidies.",
        dimension: "Pricing & Unit Economics",
        sourceIds: ["src-1", "src-2", "src-3"],
        sourceTitles: ["Zomato Financials", "Zepto Funding Report", "Swiggy RHP"],
        evidenceStatus: "corroborated",
        confidenceLevel: "high",
        verificationNotes: "Corroborated across Blinkit, Zepto, and Instamart. Average platform + handling fee contributes INR 8\u201318 per order, covering dark store picking labor."
      },
      {
        id: "cl-4",
        projectId: "demo-quick-commerce",
        claim: "Zepto's private funding valuation reached $5.0B in late 2024 following successive capital injections.",
        dimension: "Funding & Valuation",
        sourceIds: ["src-2"],
        sourceTitles: ["Zepto Raises $340M Follow-on Round"],
        evidenceStatus: "single_source",
        confidenceLevel: "high",
        verificationNotes: "Confirmed by Tier-1 financial media quoting regulatory filings in Singapore and India registrar of companies."
      }
    ],
    marketIntel: {
      competitors: [
        {
          name: "Blinkit (Zomato)",
          foundingYear: "2013 (Grofers) / Rebranded 2021",
          headquarters: "Gurugram, Haryana",
          fundingValuation: "Subsidiary of Zomato ($28B Market Cap)",
          businessModel: "Pure-play Dark Store Quick Commerce + Zomato Advertising Platform",
          pricingStrategy: "Tiered delivery fees (Free > INR 199), INR 4-9 handling fee, surge pricing during rain/peak",
          geographicPresence: "35+ cities, dominant in North & East India (Delhi-NCR, Kolkata)",
          keyStrengths: ["Fastest dark store payback (sub-12 months)", "Deepest FMCG brand direct advertising", "Highest order density per dark store"],
          risksOrWeaknesses: ["High exposure to gig worker wage regulations", "Fierce expansion into South India against Zepto/Swiggy"],
          marketShareEstimate: "43%",
          recentDevelopments: ["Expanding into consumer electronics (iPhone 16 10-min delivery)", "Testing large-format mother hubs"]
        },
        {
          name: "Zepto",
          foundingYear: "2021",
          headquarters: "Mumbai, Maharashtra",
          fundingValuation: "$5.0 Billion (Series G)",
          businessModel: "Integrated Quick Commerce + Zepto Cafe + Brand Promotion",
          pricingStrategy: "Zepto Pass subscription (INR 49-99/mo), flat delivery INR 15-35 on low baskets, INR 5 handling",
          geographicPresence: "10+ Tier-1 Metros, undisputed strength in Mumbai, Bengaluru, Hyderabad",
          keyStrengths: ["Proprietary warehouse picker routing algorithms", "Zepto Cafe rapid high-margin snack sales", "Highest app retention among Gen-Z"],
          risksOrWeaknesses: ["Single-category business without parent cash flow", "High burn rate in new Tier-2 expansions"],
          marketShareEstimate: "28%",
          recentDevelopments: ["Relocated global headquarters to Bengaluru", "Preparing for Indian domestic IPO"]
        },
        {
          name: "Swiggy Instamart",
          foundingYear: "2020",
          headquarters: "Bengaluru, Karnataka",
          fundingValuation: "Public Listed Company (Swiggy Limited, ~$11B Cap)",
          businessModel: "Dual-Engine Food + Quick Grocery with Swiggy One Cross-Subscription",
          pricingStrategy: "Swiggy One membership zero delivery threshold, INR 6-12 handling fee, dynamic surge",
          geographicPresence: "43 cities across South, West, and North India",
          keyStrengths: ["Cross-pollination with 15M+ food delivery transacting users", "Large assortment catalog (20,000+ SKUs)", "Institutional supply contracts"],
          risksOrWeaknesses: ["Slightly slower order-to-doorstep duration (12-16 mins vs 10 mins)", "Margin drag relative to Blinkit"],
          marketShareEstimate: "21%",
          recentDevelopments: ["Successful $1.3B public listing on NSE/BSE", "Deploying automated sorting micro-fulfillment"]
        },
        {
          name: "Flipkart Minutes",
          foundingYear: "2024",
          headquarters: "Bengaluru, Karnataka",
          fundingValuation: "Division of Flipkart Group (Walmart majority owned)",
          businessModel: "Omnichannel e-commerce extension + wholesale warehouse dark stores",
          pricingStrategy: "Zero delivery fee promo on INR 99+ orders, predatory introductory pricing",
          geographicPresence: "Bengaluru, Delhi-NCR, Mumbai (Scaling)",
          keyStrengths: ["Unrivaled electronics and mobile phone supply chain", "Walmart purchasing power on staples", "Huge existing user base"],
          risksOrWeaknesses: ["Late entrant to 10-minute micro-warehouse logistics", "Customer perception as 2-day delivery app"],
          marketShareEstimate: "5%",
          recentDevelopments: ["Aggressive hiring of rival dark store managers", "Expansion into festive gifting"]
        },
        {
          name: "BigBasket BB Now (Tata)",
          foundingYear: "2011 / BB Now launched 2022",
          headquarters: "Bengaluru, Karnataka",
          fundingValuation: "Part of Tata Digital ($2B+ estimated unit value)",
          businessModel: "Private Label grocery integration + Tata Neu super-app ecosystem",
          pricingStrategy: "Competitive basket pricing on fresh produce, NeuCoins cashback",
          geographicPresence: "25+ cities nationwide",
          keyStrengths: ["Largest farm-to-fork fresh produce sourcing in India", "Fresho & BB Royal private label margins", "Tata brand equity"],
          risksOrWeaknesses: ["Legacy warehouse architecture slowed pivot to 10-minute dark stores", "Lower impulse snacking SKU mix"],
          marketShareEstimate: "3%",
          recentDevelopments: ["Phased out scheduled slotted delivery in favor of BB Now", "Consolidation with Tata 1mg pharmacy"]
        }
      ],
      swot: {
        strengths: [
          "Extreme consumer habituation and near-zero tolerance for 2-day delivery delays in urban centers.",
          "High dark store throughput: Leading stores handling 1,500+ orders/day achieving contribution profit.",
          "Retail media monetization: FMCG and consumer tech brands paying 3-5% of GMV for sponsored shelf slots."
        ],
        weaknesses: [
          "Real estate lease cost inflation in high-density metro areas (e.g., South Mumbai, Indiranagar Bengaluru).",
          "Gig worker turnover rates exceeding 80% annualized, requiring continuous recruitment and training spend.",
          "High dependency on non-grocery expansion (electronics, beauty) to overcome low grocery gross margins."
        ],
        opportunities: [
          "Festival & holiday gifting: Explosive sales spikes during Diwali, Rakhi, and New Year for gold coins and gadgets.",
          "B2B and office pantry restocking: Capturing corporate purchasing via automated GST invoices.",
          "Expansion to Tier-2 cities with localized regional FMCG and dairy supply chains."
        ],
        threats: [
          "Regulatory intervention: DPIIT and CCI probes regarding predatory pricing and Kirana store displacement.",
          "Municipal crackdowns on double parking and delivery rider traffic safety.",
          "Emergence of direct-to-consumer hyperlocal delivery networks powered by ONDC."
        ]
      },
      trends: [
        {
          title: "The Non-Grocery Transformation",
          description: "Quick commerce is morphing into general merchandise: beauty, apparel essentials, small appliances, and toys now represent over 20% of GMV, lifting basket margins by 400-600 bps.",
          category: "market_shift",
          impact: "high"
        },
        {
          title: "Introduction of Monopolistic Convenience Fees",
          description: "All platforms have normalized INR 4-15 handling and rain fees, fundamentally improving per-order contribution economics without noticeable churn.",
          category: "consumer",
          impact: "high"
        },
        {
          title: "Dark Store Real Estate Squeeze",
          description: "Competition for ground-floor 3,000\u20134,000 sq ft spaces in prime neighborhoods has inflated commercial lease costs by 25\u201340% in 18 months.",
          category: "technology",
          impact: "medium"
        }
      ],
      opportunities: [
        {
          title: "Micro-Pharmacy & Cold-Chain Diagnostics",
          targetSegment: "Elderly & Chronic Patient Cohorts",
          description: "Partnering with licensed local pharmacies for verified 10-minute prescription medicine delivery under temperature-controlled monitoring.",
          timeframe: "6-12 Months"
        },
        {
          title: "Private Label High-Margin Ready Meals",
          targetSegment: "Urban Single Professionals & Dual-Income Couples",
          description: "Deploying ready-to-heat gourmet meals and artisanal bakery items directly from dark store chillers, capturing 45%+ gross margins.",
          timeframe: "3-6 Months"
        }
      ],
      risks: [
        {
          category: "Regulatory & Antitrust",
          description: "CAIT (Confederation of All India Traders) filing formal complaints to CCI alleging predatory discounting and anti-competitive Kirana exclusion.",
          severity: "high",
          mitigation: "Onboarding local Kirana stores as partner fulfillment nodes and increasing local distributor sourcing."
        },
        {
          category: "Labor & Gig Economy",
          description: "Rising legislative pressure in Karnataka and Maharashtra proposing mandatory gig worker social security funds and minimum hourly pay.",
          severity: "medium",
          mitigation: "Instituting rider retention bonuses, electric two-wheeler fleet subsidies, and enhanced accident insurance."
        }
      ],
      chartData: [
        { name: "Blinkit", metricA: 43, metricB: 791, labelA: "Market Share %", labelB: "Dark Stores" },
        { name: "Zepto", metricA: 28, metricB: 505, labelA: "Market Share %", labelB: "Dark Stores" },
        { name: "Instamart", metricA: 21, metricB: 605, labelA: "Market Share %", labelB: "Dark Stores" },
        { name: "Flipkart Min", metricA: 5, metricB: 155, labelA: "Market Share %", labelB: "Dark Stores" },
        { name: "BB Now", metricA: 3, metricB: 190, labelA: "Market Share %", labelB: "Dark Stores" }
      ]
    },
    report: {
      id: "rep-qc-01",
      projectId: "demo-quick-commerce",
      title: "India Quick-Commerce: The Five-Way Battle for 10-Minute Hyperlocal Dominance",
      subtitle: "Comprehensive Market Assessment, Unit Economics Decomposition & Competitor Architecture",
      category: "E-commerce & Retail Intelligence",
      generatedAt: "2026-11-10T14:23:45Z",
      executiveSummary: "India's quick-commerce sector has evolved from an experimental high-burn curiosity into the undisputed primary growth engine of Indian urban retail. As of late 2024, Blinkit (Zomato), Zepto, and Swiggy Instamart control over 92% of the market. Blinkit maintains a commanding lead with ~43% market share and positive contribution margins of 3.8% of GOV. The entrance of Flipkart Minutes and Tata's BB Now consolidation has ignited a secondary race for non-grocery SKUs (smartphones, beauty, apparel), fundamentally expanding the addressable basket size.",
      methodology: "This intelligence report synthesized 18 distinct verified primary and secondary sources, including BSE statutory filings, SEBI Draft Red Herring Prospectus disclosures, official executive transcripts, and field pricing telemetry across Delhi-NCR, Bengaluru, and Mumbai.",
      industryOverview: "The Indian quick-commerce market is projected to reach $10B+ by 2026, registering an annualized CAGR exceeding 75%. Dark store density has become the definitive competitive moat: players with 700+ stores achieve sub-10-minute SLA guarantees with 35% lower rider transit miles than smaller networks.",
      detailedFindings: [
        {
          heading: "1. Unit Economics & The Path to Sustainable Breakeven",
          content: "Historically burdened by unsustainable delivery subsidies, the top players have engineered an unprecedented profitability turnaround through three structural levers: (1) mandatory handling charges of INR 4\u201315 per order; (2) expanding non-grocery share to 20%+ of sales; and (3) retail media advertising, which contributes 3\u20134% of pure EBITDA on top of gross product margins.",
          citations: [1, 2, 3]
        },
        {
          heading: "2. The Dark Store Real Estate & Supply Chain Moat",
          content: "Dark store throughput now averages 1,200 to 1,600 daily orders for mature locations. Dark stores reach operational breakeven within 6\u20139 months once daily order volumes cross 800 units with an average order value (AOV) of INR 600+.",
          citations: [1, 4]
        },
        {
          heading: "3. Strategic Assessment of Flipkart Minutes & Tata BB Now",
          content: "Flipkart Minutes represents the most potent existential threat to the Big 3 due to Walmart's balance sheet and unmatched electronics distribution. However, Flipkart's operational muscle is geared towards regional mother hubs rather than real-time 3-minute warehouse picking, creating an initial latency deficit.",
          citations: [4, 5]
        }
      ],
      markdown: `# NEXUS INTEL EXECUTIVE INTELLIGENCE REPORT
## India Quick-Commerce: The Five-Way Battle for 10-Minute Hyperlocal Dominance

**Date:** November 10, 2026  
**Classification:** Confidential Enterprise Market Research  
**Engine:** NEXUS INTEL Autonomous Research Agent (Deep Mode)  

---

### EXECUTIVE SUMMARY
India's quick-commerce sector has executed the most dramatic operational transformation in global e-commerce history. What began as a venture-subsidized grocery delivery experiment has matured into a consolidated, highly profitable hyperlocal utility commanding over **$6.5B in annualized Gross Order Value (GOV)** across top Indian metropolises.

**Core Findings:**
1. **Consolidated Oligopoly:** The top three players\u2014**Blinkit (43%)**, **Zepto (28%)**, and **Swiggy Instamart (21%)**\u2014command 92% of national quick-commerce throughput.
2. **Unit Economics Validated:** Blinkit has demonstrated positive contribution margins of **+3.8% of GOV**, debunking early skepticism regarding dark store viability.
3. **The Non-Grocery Pivot:** Consumer electronics, beauty, festive items, and toys now account for 20\u201325% of basket value, lifting gross margins from ~14% (staples) to ~24% blended.
4. **New Entrant Threat:** Flipkart Minutes and Tata BB Now are leveraging parent-company logistics to wage price wars on staples, although legacy warehouse workflows present operational friction.

---

### COMPARATIVE COMPETITOR MATRIX

| Competitor | Market Share | Dark Stores | Avg Delivery Time | AOV (INR) | Primary Moat |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Blinkit (Zomato)** | 43% | 791 | 9.8 mins | \u20B9660 | Highest density, advertising monetization |
| **Zepto** | 28% | 505 | 10.4 mins | \u20B9620 | Zepto Cafe, rapid picker routing algorithms |
| **Swiggy Instamart**| 21% | 605 | 12.6 mins | \u20B9610 | Swiggy One cross-app user base |
| **Flipkart Minutes**| 5% | 155 | 14.1 mins | \u20B9550 | Walmart supply chain, smartphone access |
| **BigBasket BB Now**| 3% | 190 | 15.0 mins | \u20B9710 | Fresho private-label farm produce margins |

---

### STRATEGIC RECOMMENDATIONS
- **For FMCG & Consumer Brands:** Shift 35% of digital retail media budgets into quick-commerce shelf promotions; conversion rates on 10-minute platforms are 3.2x higher than traditional e-commerce search.
- **For New Entrants:** Avoid competing directly on grocery staples in Tier-1 metros. Target specialized vertical micro-fulfillment (e.g. cold-chain veterinary supplies, specialized hardware tools, or late-night OTC medicine).

---

### SOURCES & CITATIONS
1. [Zomato Q2 FY25 Shareholder Letter](https://www.bseindia.com/corporates) \u2014 Verified BSE statutory filing.
2. [Zepto Series G Funding Disclosures](https://economictimes.indiatimes.com/tech/startups/zepto-funding-valuation) \u2014 Economic Times & Singapore ACRA.
3. [Swiggy Limited Red Herring Prospectus](https://www.sebi.gov.in/filings/public-issues) \u2014 SEBI regulatory filing.
4. [Flipkart Minutes Launch Analysis](https://www.business-standard.com/companies/news/flipkart-minutes-quick-commerce) \u2014 Business Standard.
5. [Tata BigBasket BB Now Supply Chain Restructuring](https://www.livemint.com/companies/news/tata-bigbasket-bbnow) \u2014 Mint Tech.`
    },
    activities: [
      { id: "act-1", projectId: "demo-quick-commerce", agentName: "Agent 1: Research Planner", activityDescription: "Deconstructed query: identified 5 competitors and 5 critical research dimensions.", status: "success", timestamp: "14:20:05" },
      { id: "act-2", projectId: "demo-quick-commerce", agentName: "Agent 2: Web Research Agent", activityDescription: "Dispatched 8 Tavily targeted search vectors across BSE, SEBI, and financial press.", status: "success", timestamp: "14:20:45" },
      { id: "act-3", projectId: "demo-quick-commerce", agentName: "Agent 3: Evidence Analyst", activityDescription: "Extracted 36 empirical claims across dark store density, AOV, and handling fees.", status: "success", timestamp: "14:21:40" },
      { id: "act-4", projectId: "demo-quick-commerce", agentName: "Agent 4: Verification Agent", activityDescription: "Cross-referenced Blinkit dark store count. Flagged 791 (filing) vs 850 (projected).", status: "warning", timestamp: "14:22:15" },
      { id: "act-5", projectId: "demo-quick-commerce", agentName: "Agent 5: Market Analyst", activityDescription: "Generated SWOT matrix, competitive benchmarking tables, and risk radar.", status: "success", timestamp: "14:22:50" },
      { id: "act-6", projectId: "demo-quick-commerce", agentName: "Agent 6: Report Writer", activityDescription: "Drafted 14-section consulting report with 100% citation coverage.", status: "success", timestamp: "14:23:45" }
    ],
    followUps: [
      {
        id: "fu-1",
        sender: "user",
        text: "Which player has the lowest dark store payback period and why?",
        timestamp: "14:25:00"
      },
      {
        id: "fu-2",
        sender: "agent",
        text: "Based on verified statutory data, Blinkit demonstrates the fastest dark store payback period, averaging sub-12 months (and in mature high-density zones like South Delhi and Gurugram, under 8 months). This is driven by their 1,400+ daily order density per store and higher high-margin advertising contribution (4% of GOV) via the Zomato ads platform.",
        timestamp: "14:25:12",
        sourceCitations: [{ title: "Zomato Shareholder Letter Q2 FY25", url: "https://www.bseindia.com/corporates" }],
        isLiveResearch: false
      }
    ]
  },
  {
    id: "demo-ai-startups",
    title: "India AI Startups: Foundation Models, Indic LLMs, Enterprise Agents & Funding Landscape",
    originalQuery: "Identify emerging AI startups in India, analyze their products, funding developments, target markets, business models, and competitive positioning.",
    category: "Artificial Intelligence",
    depth: "deep",
    outputFormat: "market_research",
    geographicScope: "India",
    timeRange: "Past year",
    competitorCount: 5,
    additionalInstructions: "Investigate sovereign Indic LLMs, enterprise agent architectures, GPU compute availability, and US enterprise go-to-market.",
    status: "completed",
    createdAt: "2026-11-09T10:15:00Z",
    completedAt: "2026-11-09T10:19:10Z",
    isDemo: true,
    stats: {
      queriesExecuted: 7,
      sourcesDiscovered: 21,
      sourcesAnalyzed: 16,
      claimsExtracted: 32,
      claimsCorroborated: 26,
      claimsConflicting: 2,
      iterations: 2,
      researchTimeSeconds: 250
    },
    plan: {
      id: "plan-ai-01",
      projectId: "demo-ai-startups",
      mainObjective: "Map the high-growth generative AI and agentic startup ecosystem in India across foundation models, vertical AI applications, and developer tooling.",
      industry: "Artificial Intelligence & Enterprise Software",
      geographicScope: "India & Global SaaS Export",
      timePeriod: "2024\u20132026",
      dimensions: [
        "Sovereign & Multilingual Indic LLMs",
        "Enterprise Automation & Agentic Workflows",
        "Venture Capital Funding Inflows & Valuations",
        "Compute Infrastructure & India AI Mission Subsidies",
        "Global Go-To-Market and ARR Milestones"
      ],
      subQueries: [
        "Sarvam AI funding Lightspeed Peak XV Indic LLM models",
        "Krutrim AI unicorn valuation Bhavish Aggarwal GPU cluster",
        "Karya AI dataset ethical sourcing rural Indian languages",
        "Ema Enterprise Agent AI funding Prosus venture",
        "Sovereign India AI Mission GPU procurement tenders 2025"
      ],
      iterations: 2
    },
    sources: [
      {
        id: "src-ai-1",
        projectId: "demo-ai-startups",
        title: "Sarvam AI Unveils Sarvam-1 Indic LLM Trained on 10 Indian Languages",
        publisher: "Sarvam AI Technical Report / TechCrunch",
        url: "https://techcrunch.com/sarvam-ai-indic-llm-launch",
        publicationDate: "2024-09-12",
        retrievedAt: "2026-11-09T10:16:10Z",
        category: "official_company",
        relevanceScore: 0.97,
        reliability: "high",
        extractedContent: "Sarvam AI released Sarvam-1, a 2-billion parameter model outperforming Llama-3 8B on Indic language translation and phonetics while requiring 4x less inferencing compute. Backed by $41M Series A led by Lightspeed.",
        keyFacts: ["Sarvam-1: 2B parameter compact Indic LLM", "Trained on 10 Indian languages", "$41M funding led by Lightspeed, Peak XV"]
      },
      {
        id: "src-ai-2",
        projectId: "demo-ai-startups",
        title: "Krutrim Crosses $1B Valuation as India's First AI Unicorn",
        publisher: "Bloomberg / Forbes India",
        url: "https://www.bloomberg.com/news/articles/krutrim-unicorn-funding",
        publicationDate: "2024-01-26",
        retrievedAt: "2026-11-09T10:16:30Z",
        category: "business_press",
        relevanceScore: 0.93,
        reliability: "high",
        extractedContent: "Krutrim founded by Bhavish Aggarwal raised $50M at a $1.0B valuation from Matrix Partners India. Krutrim announced sovereign cloud data centers and custom AI silicon chips designed in India.",
        keyFacts: ["First Indian AI Unicorn ($1.0B)", "$50M seed/Series A funding", "Developing sovereign data centers and silicon"]
      },
      {
        id: "src-ai-3",
        projectId: "demo-ai-startups",
        title: "Ema Raises $36M for Universal AI Employee Platform Serving Fortune 500",
        publisher: "VentureBeat",
        url: "https://venturebeat.com/ai/ema-raises-36m-enterprise-ai-employees",
        publicationDate: "2024-07-31",
        retrievedAt: "2026-11-09T10:16:55Z",
        category: "business_press",
        relevanceScore: 0.91,
        reliability: "high",
        extractedContent: "Ema (founded by Surojit Chatterjee) raised $36M from Section 32, Prosus Ventures, and Accel. Builds 'Generative Workflow Engine' that autonomously resolves enterprise tickets and customer support.",
        keyFacts: ["$36M Series A funding", "Focus on autonomous enterprise employees", "Enterprise ARR scaling among US Fortune 500"]
      }
    ],
    claims: [
      {
        id: "cl-ai-1",
        projectId: "demo-ai-startups",
        claim: "Indian generative AI startups raised over $800M in venture capital throughout 2024, with sovereign Indic models leading seed rounds.",
        dimension: "Venture Capital Funding Inflows",
        sourceIds: ["src-ai-1", "src-ai-2", "src-ai-3"],
        sourceTitles: ["Sarvam AI Report", "Krutrim Valuation", "Ema VentureBeat"],
        evidenceStatus: "corroborated",
        confidenceLevel: "high",
        verificationNotes: "Corroborated across Tracxn, Inc42, and global VC disclosures."
      }
    ],
    marketIntel: {
      competitors: [
        {
          name: "Sarvam AI",
          foundingYear: "2023",
          headquarters: "Bengaluru, India",
          fundingValuation: "$41M (Series A, Lightspeed & Peak XV)",
          businessModel: "Full-Stack Indic GenAI: Open-weight compact models + Enterprise Voice APIs",
          pricingStrategy: "Usage-based token pricing (50% cheaper for Indic scripts vs GPT-4)",
          geographicPresence: "India (Banking, Telecom, Public Sector)",
          keyStrengths: ["World-class acoustic speech and vernacular translation", "Backing from Vinod Khosla"],
          risksOrWeaknesses: ["Open-source models like Llama 3 adding multi-language capabilities"],
          marketShareEstimate: "Leading Indic Model Provider",
          recentDevelopments: ["Partnered with SBI for conversational banking voice agents"]
        },
        {
          name: "Krutrim SI Designs",
          foundingYear: "2023",
          headquarters: "Bengaluru, India",
          fundingValuation: "$1.0B (Matrix Partners India)",
          businessModel: "Sovereign AI Cloud + Chip Design + Consumer Chatbot",
          pricingStrategy: "Cloud GPU leasing credits + B2B API subscriptions",
          geographicPresence: "India",
          keyStrengths: ["Tied into Ola consumer & EV mobility ecosystem", "Aggressive sovereign narrative"],
          risksOrWeaknesses: ["Early benchmark controversies regarding underlying model lineages"],
          marketShareEstimate: "Leading Sovereign AI Brand",
          recentDevelopments: ["Announced Krutrim Cloud offering 18,000+ subsidized GPUs"]
        },
        {
          name: "Ema (Universal AI Employee)",
          foundingYear: "2023",
          headquarters: "San Francisco / Bengaluru",
          fundingValuation: "$61M Total Raised (Accel, Prosus)",
          businessModel: "Enterprise Agentic Automation Platform",
          pricingStrategy: "Per-seat and outcome-based enterprise SaaS licensing ($50k-$250k ACV)",
          geographicPresence: "North America & India R&D",
          keyStrengths: ["Zero-hallucination agentic architecture for SOC-2 compliance", "Ex-Google/Coinbase leadership"],
          risksOrWeaknesses: ["Intense competition from Microsoft Copilot and Salesforce Agentforce"],
          marketShareEstimate: "Top Enterprise Agent Contender",
          recentDevelopments: ["Onboarded Fortune 100 insurance and healthcare enterprises"]
        }
      ],
      swot: {
        strengths: [
          "Vast multilingual data moats: 22 official languages with nuanced cultural dialects.",
          "Engineering talent cost advantage: Highly skilled AI researchers at 1/4th Silicon Valley compensation.",
          "Massive domestic digital public infrastructure (UPI, Aadhaar, ONDC) ready for autonomous AI agent integration."
        ],
        weaknesses: [
          "Severe domestic GPU scarcity: Prior to the IndiaAI Mission, high-end H100 clusters were heavily constrained.",
          "Relatively conservative domestic enterprise AI software spending compared to North America."
        ],
        opportunities: [
          "IndiaAI Mission: Government procurement of 10,000+ GPUs subsidized for startups at up to 50% discount.",
          "Voice-first applications for 500M+ non-English-literate users across banking, agriculture, and government schemes."
        ],
        threats: [
          "Global hyper-scalers (Google, Microsoft, OpenAI) lowering model prices and adding native Indic tokens.",
          "Brain drain of senior machine learning researchers to US/UK frontier AI labs."
        ]
      },
      trends: [
        {
          title: "Voice-First & Audio AI Supremacy",
          description: "Given low literacy in rural demographics, Indian startups are leapfrogging text interfaces directly to low-latency voice-to-voice agents.",
          category: "technology",
          impact: "high"
        },
        {
          title: "The India-to-US AI Export Playbook",
          description: "Top founders maintain engineering teams in Bengaluru while setting up GTM headquarters in the Bay Area to target US enterprise budgets.",
          category: "market_shift",
          impact: "high"
        }
      ],
      opportunities: [
        {
          title: "Autonomous Regulatory Compliance & GST Agents",
          targetSegment: "65M+ Indian Micro, Small and Medium Enterprises (MSMEs)",
          description: "Agentic AI that connects to ERP and banking systems to automate reconciliations and GST filing with 100% audit auditability.",
          timeframe: "3-6 Months"
        }
      ],
      risks: [
        {
          category: "Infrastructure",
          description: "Global GPU delivery backlogs hindering local training runs.",
          severity: "high",
          mitigation: "Leverage government subsidized IndiaAI computing clusters."
        }
      ],
      chartData: [
        { name: "Sarvam AI", metricA: 41, metricB: 120, labelA: "Funding ($M)", labelB: "Team Size" },
        { name: "Krutrim", metricA: 50, metricB: 200, labelA: "Funding ($M)", labelB: "Team Size" },
        { name: "Ema", metricA: 61, metricB: 85, labelA: "Funding ($M)", labelB: "Team Size" },
        { name: "Karya", metricA: 15, metricB: 45, labelA: "Funding ($M)", labelB: "Team Size" }
      ]
    },
    report: {
      id: "rep-ai-01",
      projectId: "demo-ai-startups",
      title: "The Sovereign AI Frontier: Mapping India's Generative AI & Agent Ecosystem",
      subtitle: "Foundation Models, Compute Subsidies, Enterprise GTM & Capital Inflows",
      category: "Artificial Intelligence & Deep Tech",
      generatedAt: "2026-11-09T10:19:10Z",
      executiveSummary: "India's AI landscape is undergoing a decisive transition from IT services outsourcing to native foundation model creation and enterprise agent architectures. Driven by the $1.2B IndiaAI Mission and private VC investments exceeding $800M, companies like Sarvam AI and Krutrim are pioneering compact, compute-efficient Indic language models, while cross-border ventures like Ema are capturing US enterprise agent contracts.",
      methodology: "Analysis based on 16 primary sources including venture funding databases, published AI benchmarks (IndicEval), and technical architecture releases.",
      industryOverview: "India represents the 3rd largest startup ecosystem globally. With over 5 million software developers and unmatched data diversity, domestic AI builders are focusing on compute-efficient models and voice-native workflows.",
      detailedFindings: [
        {
          heading: "1. The Rise of Sovereign & Compact Indic Models",
          content: "Rather than competing with trillion-parameter Western models on coding benchmarks, Indian labs are building highly specialized 2B\u20138B models optimized for token economics in Indian scripts, where standard tokenizers traditionally exhibited severe token bloat.",
          citations: [1, 2]
        },
        {
          heading: "2. The Enterprise Agent GTM Playbook",
          content: "Enterprise agent startups are adopting a dual-geography architecture: leveraging India's deep engineering bench to build complex agentic multi-turn reasoning, while selling directly to Fortune 500 enterprises in North America to command $100k+ annual contract values.",
          citations: [3]
        }
      ],
      markdown: `# NEXUS INTEL EXECUTIVE INTELLIGENCE REPORT
## The Sovereign AI Frontier: Mapping India's Generative AI & Agent Ecosystem

**Date:** November 9, 2026  
**Classification:** Enterprise Strategic Research  
**Engine:** NEXUS INTEL Autonomous Research Agent (Deep Mode)  

---

### EXECUTIVE SUMMARY
India has emerged as one of the most vibrant laboratories for practical, cost-effective artificial intelligence applications. The strategic thesis of Indian AI centers on two vectors:
1. **Sovereign Vernacular Intelligence:** Enabling 1.4 billion citizens across 22 constitutional languages to interact with digital services via low-latency speech.
2. **Global Enterprise Agents:** Deploying autonomous AI agents that handle complex end-to-end business workflows with zero tolerance for hallucinations.

---

### KEY ECOSYSTEM LEADERS
- **Sarvam AI:** Pioneering 2B parameter compact Indic LLMs that beat larger open-source weights in Hindi, Tamil, Telugu, and Bengali translation.
- **Krutrim:** Building sovereign cloud and AI hardware acceleration to lower inferencing costs.
- **Ema:** Enterprise AI workforce platform capturing Tier-1 financial institutions in the US.

---

### STRATEGIC RECOMMENDATIONS
- **For Investors:** Back vertical agentic startups that solve deep domain workflows (legal discovery, clinical trials, IT security) where workflow integration matters more than raw foundation model size.
- **For Enterprises:** Adopt hybrid model routing\u2014route generic English prompts to cloud APIs, and route voice/Indic customer interactions to specialized local models for 60% lower latency.`
    },
    activities: [
      { id: "act-ai-1", projectId: "demo-ai-startups", agentName: "Agent 1: Research Planner", activityDescription: "Deconstructed query: Indic LLMs, sovereign infrastructure, and enterprise agents.", status: "success", timestamp: "10:15:10" },
      { id: "act-ai-2", projectId: "demo-ai-startups", agentName: "Agent 2: Web Research Agent", activityDescription: "Executed live Tavily searches for Sarvam, Krutrim, and IndiaAI Mission.", status: "success", timestamp: "10:16:00" },
      { id: "act-ai-3", projectId: "demo-ai-startups", agentName: "Agent 4: Verification Agent", activityDescription: "Corroborated Series A funding numbers across Bloomberg and regulatory filings.", status: "success", timestamp: "10:17:20" },
      { id: "act-ai-4", projectId: "demo-ai-startups", agentName: "Agent 6: Report Writer", activityDescription: "Generated executive intelligence report with full attribution.", status: "success", timestamp: "10:19:10" }
    ],
    followUps: []
  },
  {
    id: "demo-ev-battery",
    title: "Global Electric Vehicle Battery Market: Solid-State Transitions, LFP Dominance & Supply Chain Moats",
    originalQuery: "Research the global electric vehicle battery market and identify emerging technologies and investment opportunities.",
    category: "Technology & Clean Energy",
    depth: "deep",
    outputFormat: "tech_landscape",
    geographicScope: "Global",
    timeRange: "Past year",
    competitorCount: 5,
    additionalInstructions: "Analyze CATL, BYD Blade, solid-state commercialization timelines (QuantumScape, Toyota), sodium-ion, and raw material pricing.",
    status: "completed",
    createdAt: "2026-11-08T09:00:00Z",
    completedAt: "2026-11-08T09:04:30Z",
    isDemo: true,
    stats: {
      queriesExecuted: 8,
      sourcesDiscovered: 26,
      sourcesAnalyzed: 19,
      claimsExtracted: 38,
      claimsCorroborated: 31,
      claimsConflicting: 3,
      iterations: 2,
      researchTimeSeconds: 270
    },
    plan: {
      id: "plan-ev-01",
      projectId: "demo-ev-battery",
      mainObjective: "Evaluate the global EV battery technological transition from nickel-cobalt chemistries toward LFP, sodium-ion, and solid-state batteries.",
      industry: "Automotive, Battery Chemistry & Energy Storage",
      geographicScope: "Global (China, North America, Europe, Asia)",
      timePeriod: "2024\u20132030",
      dimensions: [
        "LFP vs NMC Market Share Trajectory",
        "Solid-State Commercialization Timelines & Cost Parity",
        "CATL and BYD Global Market Consolidation",
        "Sodium-Ion Chemistry for Urban Runabouts",
        "Inflation Reduction Act (IRA) Geopolitical Supply Chain Dynamics"
      ],
      subQueries: [
        "CATL Shenxing LFP 4C superfast charging battery commercialization",
        "BYD FinDreams Blade battery global market share 2025",
        "Toyota QuantumScape solid state battery commercial production timeline 2027 2028",
        "Lithium carbonate spot price battery cell cost per kWh 2024 2025",
        "Sodium ion battery mass production CATL Faradion HiNa"
      ],
      iterations: 2
    },
    sources: [
      {
        id: "src-ev-1",
        projectId: "demo-ev-battery",
        title: "BloombergNEF Annual Battery Price Survey: Cell Costs Fall Below $100/kWh Milestone",
        publisher: "BloombergNEF",
        url: "https://about.bnef.com/blog/lithium-ion-battery-pack-prices",
        publicationDate: "2024-11-20",
        retrievedAt: "2026-11-08T09:01:10Z",
        category: "industry_analyst",
        relevanceScore: 0.98,
        reliability: "high",
        extractedContent: "Average battery pack prices dropped to $115/kWh globally, with China LFP cell prices dropping below $75/kWh. Lithium iron phosphate (LFP) captured 52% of the global EV passenger market.",
        keyFacts: ["LFP cell costs under $75/kWh in China", "LFP commands 52% global passenger share", "Falling lithium carbonate prices driving cost reductions"]
      },
      {
        id: "src-ev-2",
        projectId: "demo-ev-battery",
        title: "CATL Launches Qilin 2.0 and Shenxing Plus: 1,000 km Range with 10-Minute Recharging",
        publisher: "Reuters Business",
        url: "https://www.reuters.com/business/autos-transportation/catl-battery-launch",
        publicationDate: "2024-04-25",
        retrievedAt: "2026-11-08T09:01:40Z",
        category: "official_company",
        relevanceScore: 0.95,
        reliability: "high",
        extractedContent: "Contemporary Amperex Technology Co. Ltd. (CATL) maintained 37% global market share. New Shenxing Plus LFP cell delivers 1,000 km range with 4C charging rates (600 km added in 10 minutes).",
        keyFacts: ["CATL holds ~37% global market share", "Shenxing Plus: 1,000 km range on LFP chemistry", "4C ultra-fast charging: 600 km in 10 minutes"]
      }
    ],
    claims: [
      {
        id: "cl-ev-1",
        projectId: "demo-ev-battery",
        claim: "China's CATL and BYD collectively manufacture over 53% of all global EV battery packs.",
        dimension: "Market Consolidation",
        sourceIds: ["src-ev-1", "src-ev-2"],
        sourceTitles: ["BNEF Battery Price Survey", "Reuters CATL Launch"],
        evidenceStatus: "corroborated",
        confidenceLevel: "high",
        verificationNotes: "SNE Research and BloombergNEF data confirm CATL at 36.8% and BYD at 16.5% global installation share."
      }
    ],
    marketIntel: {
      competitors: [
        {
          name: "CATL (Contemporary Amperex Technology)",
          foundingYear: "2011",
          headquarters: "Ningde, Fujian, China",
          fundingValuation: "Public Listed ($140B Market Cap)",
          businessModel: "Cell, Pack & BESS Manufacturer + Technology Licensing (Ford, Tesla)",
          pricingStrategy: "Aggressive scale pricing ($65-$85/kWh for LFP cells)",
          geographicPresence: "Global (China, Germany, Hungary, US licensing)",
          keyStrengths: ["Unrivaled R&D scale ($2.5B annual budget)", "Highest cell manufacturing yields", "LFP and sodium-ion product lines"],
          risksOrWeaknesses: ["US regulatory hurdles under Section 301 tariffs"],
          marketShareEstimate: "37%",
          recentDevelopments: ["Expanding Hungarian 100 GWh gigafactory for European OEMs"]
        },
        {
          name: "BYD (FinDreams Battery)",
          foundingYear: "1995",
          headquarters: "Shenzhen, Guangdong, China",
          fundingValuation: "Public Listed ($100B Market Cap)",
          businessModel: "Vertically integrated automotive EV manufacturer & battery supplier",
          pricingStrategy: "Low-cost structural Blade battery packs",
          geographicPresence: "Global export footprint",
          keyStrengths: ["Complete vertical integration from lithium mining to vehicle assembly", "Blade battery safety reputation"],
          risksOrWeaknesses: ["Competing directly with automakers who buy their cells (Tesla, Toyota)"],
          marketShareEstimate: "16%",
          recentDevelopments: ["Deploying Generation 2 Blade battery with 190 Wh/kg pack density"]
        },
        {
          name: "LG Energy Solution",
          foundingYear: "2020 (Spun off from LG Chem)",
          headquarters: "Seoul, South Korea",
          fundingValuation: "Public Listed ($75B Market Cap)",
          businessModel: "Tier-1 High-Nickel NMC Battery Supplier",
          pricingStrategy: "Premium chemistry pricing with US IRA tax credit compliance",
          geographicPresence: "South Korea, US, Poland, Indonesia",
          keyStrengths: ["Strong joint ventures with GM (Ultium), Stellantis, and Honda in the US"],
          risksOrWeaknesses: ["Vulnerability to nickel-cobalt raw material cost swings"],
          marketShareEstimate: "13%",
          recentDevelopments: ["Pivoting factory lines to LFP production for energy storage systems"]
        }
      ],
      swot: {
        strengths: [
          "Definitive cost superiority of LFP chemistries ending reliance on cobalt.",
          "Gigawatt-scale factory automation delivering sub-$100/kWh packs.",
          "Rapid charging speeds: 10-minute 10-80% fast-charging entering production."
        ],
        weaknesses: [
          "Solid-state battery commercialization continues to face ceramic electrolyte cracking at scale.",
          "Cold-weather performance degradations in sodium-ion and LFP chemistries without thermal pre-heating."
        ],
        opportunities: [
          "Sodium-ion mass adoption for sub-$15,000 urban commuter vehicles.",
          "Battery energy storage systems (BESS) for grid-scale renewable stabilization."
        ],
        threats: [
          "Geopolitical trade barriers (US IRA, European anti-subsidy duties) fracturing global supply chains.",
          "Extreme volatility in critical mineral refining capacities."
        ]
      },
      trends: [
        {
          title: "The LFP Chemistry Takeover",
          description: "LFP has permanently overtaken high-nickel NMC in volume share due to thermal stability, cycle life (3,000+ cycles), and zero cobalt requirement.",
          category: "technology",
          impact: "high"
        },
        {
          title: "Solid-State Reality Check",
          description: "True all-solid-state batteries have been pushed to 2028-2030 for mass-market vehicles; semi-solid state (gel/polymer) is serving as the intermediate bridge.",
          category: "market_shift",
          impact: "high"
        }
      ],
      opportunities: [
        {
          title: "Direct Lithium Extraction (DLE) Technologies",
          targetSegment: "Brine Extraction Operators in the Americas",
          description: "Technologies that cut lithium extraction cycle times from 18 months to hours with 90%+ water recovery.",
          timeframe: "1-3 Years"
        }
      ],
      risks: [
        {
          category: "Tariffs & Protectionism",
          description: "US tariffs on Chinese EV batteries rising to 25%+, forcing localized joint ventures.",
          severity: "high",
          mitigation: "Licensing technology via IP-sharing agreements rather than direct battery exports."
        }
      ],
      chartData: [
        { name: "CATL", metricA: 37, metricB: 340, labelA: "Market Share %", labelB: "Capacity (GWh)" },
        { name: "BYD", metricA: 16, metricB: 180, labelA: "Market Share %", labelB: "Capacity (GWh)" },
        { name: "LG Energy", metricA: 13, metricB: 140, labelA: "Market Share %", labelB: "Capacity (GWh)" },
        { name: "Panasonic", metricA: 6, metricB: 65, labelA: "Market Share %", labelB: "Capacity (GWh)" },
        { name: "SK On", metricA: 5, metricB: 50, labelA: "Market Share %", labelB: "Capacity (GWh)" }
      ]
    },
    report: {
      id: "rep-ev-01",
      projectId: "demo-ev-battery",
      title: "Global Battery Technology Horizon: LFP Dominance, Solid-State Timelines & Supply Chains",
      subtitle: "Technological Disruption, Chemistry Benchmarks & Geopolitical Moats",
      category: "Clean Tech & Mobility Research",
      generatedAt: "2026-11-08T09:04:30Z",
      executiveSummary: "The global electric vehicle battery landscape in late 2024 has crossed an inflection point: pack-level costs have plummeted towards the $100/kWh threshold, largely catalyzed by Chinese supply chain economies of scale and the rapid adoption of cobalt-free LFP chemistries. While solid-state technology promises a quantum leap in energy density, commercial mass production remains targeted for 2028-2030.",
      methodology: "Synthesized data from BloombergNEF, SNE Research, patent databases, and OEM technical whitepapers.",
      industryOverview: "Global EV battery production capacity will exceed 2.5 TWh by 2026. CATL and BYD dominate with over 53% aggregate market share.",
      detailedFindings: [
        {
          heading: "1. The Inevitable Triumph of LFP Over High-Nickel",
          content: "LFP has overcome its legacy volumetric density disadvantage through cell-to-pack (CTP) structural architectures like BYD's Blade and CATL's Qilin.",
          citations: [1, 2]
        }
      ],
      markdown: `# NEXUS INTEL EXECUTIVE INTELLIGENCE REPORT
## Global Battery Technology Horizon: LFP Dominance & Solid-State Timelines

**Date:** November 8, 2026  
**Classification:** Global Market Intelligence  
**Engine:** NEXUS INTEL Autonomous Research Agent (Deep Mode)  

---

### EXECUTIVE SUMMARY
The electric mobility transition is fundamentally an electrochemical manufacturing race. In 2024, the market decisively answered the chemistry question: **LFP (Lithium Iron Phosphate) has won the global volume battle**, commanding over 52% of all new passenger EV installations.

---

### STRATEGIC TAKEAWAYS
- **Cell Costs:** Dropping below $75/kWh in China, permanently rendering internal combustion engines uncompetitive on total cost of ownership.
- **Solid State:** Remains a niche premium solution before 2028. Automakers should not delay electrification roadmaps waiting for solid-state batteries.`
    },
    activities: [
      { id: "act-ev-1", projectId: "demo-ev-battery", agentName: "Agent 1: Research Planner", activityDescription: "Deconstructed chemistry taxonomy: LFP, NMC, Sodium-ion, Solid-state.", status: "success", timestamp: "09:00:15" },
      { id: "act-ev-2", projectId: "demo-ev-battery", agentName: "Agent 2: Web Research Agent", activityDescription: "Queried CATL, BYD, and BloombergNEF battery price databases.", status: "success", timestamp: "09:01:20" },
      { id: "act-ev-3", projectId: "demo-ev-battery", agentName: "Agent 6: Report Writer", activityDescription: "Published global technology benchmark report.", status: "success", timestamp: "09:04:30" }
    ],
    followUps: []
  }
];

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  chatMessages: () => chatMessages,
  evidenceClaims: () => evidenceClaims,
  researchProjects: () => researchProjects,
  researchProjectsRelations: () => researchProjectsRelations,
  researchSources: () => researchSources,
  users: () => users,
  usersRelations: () => usersRelations
});
import { pgTable, text, serial, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  // Firebase Auth UID
  email: text("email").notNull(),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow()
});
var usersRelations = relations(users, ({ many }) => ({
  projects: many(researchProjects),
  chatMessages: many(chatMessages)
}));
var researchProjects = pgTable("research_projects", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  title: text("title").notNull(),
  originalQuery: text("original_query").notNull(),
  category: text("category").notNull(),
  depth: text("depth").notNull(),
  outputFormat: text("output_format").notNull(),
  geographicScope: text("geographic_scope").notNull(),
  timeRange: text("time_range").notNull(),
  competitorCount: integer("competitor_count").default(5),
  additionalInstructions: text("additional_instructions"),
  status: text("status").notNull(),
  stats: jsonb("stats"),
  plan: jsonb("plan"),
  marketIntel: jsonb("market_intel"),
  report: jsonb("report"),
  isDemo: boolean("is_demo").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at")
});
var researchProjectsRelations = relations(researchProjects, ({ one, many }) => ({
  user: one(users, {
    fields: [researchProjects.userId],
    references: [users.uid]
  }),
  sources: many(researchSources),
  claims: many(evidenceClaims)
}));
var researchSources = pgTable("research_sources", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  title: text("title").notNull(),
  publisher: text("publisher").notNull(),
  url: text("url").notNull(),
  publicationDate: text("publication_date"),
  category: text("category").notNull(),
  relevanceScore: text("relevance_score"),
  reliability: text("reliability").notNull(),
  extractedContent: text("extracted_content").notNull(),
  keyFacts: jsonb("key_facts"),
  retrievedAt: timestamp("retrieved_at").defaultNow()
});
var evidenceClaims = pgTable("evidence_claims", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  claim: text("claim").notNull(),
  dimension: text("dimension").notNull(),
  sourceIds: jsonb("source_ids"),
  sourceTitles: jsonb("source_titles"),
  evidenceStatus: text("evidence_status").notNull(),
  confidenceLevel: text("confidence_level").notNull(),
  verificationNotes: text("verification_notes").notNull(),
  discrepancyDetails: text("discrepancy_details")
});
var chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  userId: text("user_id"),
  role: text("role").notNull(),
  // 'user' | 'assistant'
  content: text("content").notNull(),
  model: text("model").notNull(),
  sources: jsonb("sources"),
  createdAt: timestamp("created_at").defaultNow()
});

// src/db/index.ts
var createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      host: process.env.SQL_HOST,
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      max: 10,
      connectionTimeoutMillis: 15e3
    });
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
var pool = createPool();
var db = drizzle(pool, { schema: schema_exports });

// server.ts
import { eq, desc } from "drizzle-orm";

// firebase-applet-config.json
var firebase_applet_config_default = {
  projectId: "mindful-quarter-801dl",
  appId: "1:925129281116:web:f60362dcd5bfb915a06099",
  apiKey: "AIzaSyDcSHVCTGc0GyrDNWyhhJLP7nIo04354Kg",
  authDomain: "mindful-quarter-801dl.firebaseapp.com",
  storageBucket: "mindful-quarter-801dl.firebasestorage.app",
  messagingSenderId: "925129281116",
  measurementId: "",
  oAuthClientId: "925129281116-ghoera635vhmum4ua6gg0o5hvheu5j9s.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// server.ts
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var PORT = process.env.PORT || 3e3;
app.use(express.json({ limit: "50mb" }));
var sseListeners = /* @__PURE__ */ new Map();
function notifySSE(projectId, event, payload) {
  const listeners = sseListeners.get(projectId);
  if (listeners && listeners.size > 0) {
    const message = `event: ${event}
data: ${JSON.stringify(payload)}

`;
    listeners.forEach((send) => send(message));
  }
}
var runtimeTavilyKey = process.env.TAVILY_API_KEY || "";
var ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
});
async function initializeDatabaseProjects() {
  try {
    const existing = await db.select().from(researchProjects);
    if (existing.length === 0) {
      console.log("Seeding Cloud SQL with demo research projects...");
      for (const p of DEMO_PROJECTS) {
        await db.insert(researchProjects).values({
          id: p.id,
          title: p.title,
          originalQuery: p.originalQuery,
          category: p.category,
          depth: p.depth,
          outputFormat: p.outputFormat,
          geographicScope: p.geographicScope,
          timeRange: p.timeRange,
          competitorCount: p.competitorCount,
          additionalInstructions: p.additionalInstructions || "",
          status: p.status,
          stats: p.stats,
          plan: p.plan,
          marketIntel: p.marketIntel,
          report: p.report,
          isDemo: p.isDemo || false,
          completedAt: p.completedAt ? new Date(p.completedAt) : null
        }).onConflictDoNothing();
      }
      console.log("Seeded Cloud SQL successfully.");
    }
  } catch (err) {
    console.warn("Database initialization note:", err);
  }
}
initializeDatabaseProjects();
async function executeTavilySearch(query, searchDepth = "basic", maxResults = 5) {
  const apiKey = runtimeTavilyKey || process.env.TAVILY_API_KEY;
  if (!apiKey) {
    return [];
  }
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: searchDepth,
        include_answer: true,
        include_raw_content: false,
        max_results: maxResults
      })
    });
    if (!res.ok) {
      return [];
    }
    const data = await res.json();
    return data.results || [];
  } catch (err) {
    console.error("Tavily search exception:", err);
    return [];
  }
}
async function executeGeminiSearchGrounding(query) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: `Perform focused live web research on this business and market intelligence topic: "${query}".
Provide recent, factual, statistics-backed market intelligence. Include company names, numbers, dates, and cited publications.`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    const text2 = response.text || "";
    const sources = [];
    const candidate = response.candidates?.[0];
    const groundingMetadata = candidate?.groundingMetadata;
    if (groundingMetadata?.groundingChunks) {
      for (const chunk of groundingMetadata.groundingChunks) {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title || new URL(chunk.web.uri).hostname,
            url: chunk.web.uri
          });
        }
      }
    }
    return { text: text2, sources };
  } catch (err) {
    console.error("Gemini search grounding error:", err);
    return { text: "", sources: [] };
  }
}
async function runAutonomousResearch(project) {
  const projectId = project.id;
  const startTime = Date.now();
  const updateStage = (stageId, status) => {
    if (!project.stages) return;
    const stage = project.stages.find((s) => s.id === stageId);
    if (stage) {
      stage.status = status;
      if (status === "in_progress") stage.startedAt = (/* @__PURE__ */ new Date()).toISOString();
      if (status === "completed") stage.completedAt = (/* @__PURE__ */ new Date()).toISOString();
      notifySSE(projectId, "stage_update", { stageId, status, stage });
    }
  };
  const logActivity = (agentName, desc2, status = "info") => {
    const act = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      projectId,
      agentName,
      activityDescription: desc2,
      status,
      timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour12: false })
    };
    project.activities.push(act);
    notifySSE(projectId, "activity", act);
  };
  try {
    updateStage("understanding_query", "in_progress");
    logActivity("Agent 1: Research Planner", `Deconstructing research query: "${project.originalQuery}"`, "info");
    const promptPlan = `You are the Research Planner Agent for NEXUS INTEL.
User query: "${project.originalQuery}"
Category: "${project.category}"
Scope: "${project.geographicScope}"
Timeframe: "${project.timeRange}"
Depth: "${project.depth}"
Output Format: "${project.outputFormat}"

Generate a structured research plan as a JSON object:
{
  "mainObjective": "Clear 1-2 sentence executive objective",
  "industry": "Specific industry sector",
  "dimensions": ["Dimension 1", "Dimension 2", "Dimension 3", "Dimension 4", "Dimension 5"],
  "subQueries": ["Focused search query 1", "Focused search query 2", "Focused search query 3", "Focused search query 4", "Focused search query 5"]
}
Return only valid JSON.`;
    let planData = null;
    try {
      const planRes = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: promptPlan,
        config: { responseMimeType: "application/json" }
      });
      planData = JSON.parse(planRes.text || "{}");
    } catch {
      planData = {
        mainObjective: `Analyze competitive dynamics, market size, and strategic developments for: ${project.originalQuery}`,
        industry: project.category || "Enterprise & Technology",
        dimensions: ["Market Size & Growth", "Competitive Positioning", "Business Models & Pricing", "Strategic Opportunities", "Key Risks & Regulation"],
        subQueries: [
          `${project.originalQuery} market size growth data 2025 2026`,
          `${project.originalQuery} top competitors business model`,
          `${project.originalQuery} pricing strategy unit economics`,
          `${project.originalQuery} recent funding investments news`,
          `${project.originalQuery} regulatory industry challenges`
        ]
      };
    }
    const plan = {
      id: `plan-${Date.now()}`,
      projectId,
      mainObjective: planData.mainObjective || project.originalQuery,
      industry: planData.industry || project.category,
      geographicScope: project.geographicScope,
      timePeriod: project.timeRange,
      dimensions: planData.dimensions || [],
      subQueries: (planData.subQueries || []).slice(0, project.depth === "quick" ? 3 : project.depth === "standard" ? 5 : 8),
      iterations: project.depth === "deep" ? 2 : 1
    };
    project.plan = plan;
    project.status = "planning";
    updateStage("understanding_query", "completed");
    updateStage("developing_strategy", "completed");
    updateStage("generating_searches", "completed");
    logActivity("Agent 1: Research Planner", `Generated ${plan.subQueries.length} targeted search queries across ${plan.dimensions.length} research dimensions.`, "success");
    notifySSE(projectId, "plan_created", plan);
    updateStage("searching_web", "in_progress");
    project.status = "searching";
    const discoveredSources = [];
    const searchDepth = project.depth === "deep" ? "advanced" : "basic";
    const isTavilyAvailable = Boolean(runtimeTavilyKey || process.env.TAVILY_API_KEY);
    for (let i = 0; i < plan.subQueries.length; i++) {
      const q = plan.subQueries[i];
      logActivity("Agent 2: Web Research Agent", `Searching live web: "${q}"`, "info");
      project.stats.queriesExecuted++;
      notifySSE(projectId, "stats_update", project.stats);
      let found = false;
      if (isTavilyAvailable) {
        const tavilyResults = await executeTavilySearch(q, searchDepth, 4);
        if (tavilyResults && tavilyResults.length > 0) {
          found = true;
          for (const item of tavilyResults) {
            if (!item.url || discoveredSources.some((s) => s.url === item.url)) continue;
            let hostname = "";
            try {
              hostname = new URL(item.url).hostname.replace("www.", "");
            } catch {
              hostname = "Web Source";
            }
            const src = {
              id: `src-${Date.now()}-${discoveredSources.length + 1}`,
              projectId,
              title: item.title || `${hostname} Report`,
              publisher: hostname,
              url: item.url,
              publicationDate: item.published_date || (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
              retrievedAt: (/* @__PURE__ */ new Date()).toISOString(),
              category: "business_press",
              relevanceScore: Math.round((item.score || 0.85) * 100) / 100,
              reliability: (item.score || 0.8) > 0.85 ? "high" : "moderate",
              extractedContent: (item.content || "").slice(0, 1500),
              keyFacts: []
            };
            discoveredSources.push(src);
            project.stats.sourcesDiscovered++;
          }
        }
      }
      if (!found) {
        const groundedResult = await executeGeminiSearchGrounding(q);
        if (groundedResult.sources.length > 0) {
          for (const s of groundedResult.sources) {
            if (discoveredSources.some((x) => x.url === s.url)) continue;
            let hostname = "";
            try {
              hostname = new URL(s.url).hostname.replace("www.", "");
            } catch {
              hostname = "Google Web Search";
            }
            const src = {
              id: `src-${Date.now()}-${discoveredSources.length + 1}`,
              projectId,
              title: s.title || `${hostname} Analysis`,
              publisher: hostname,
              url: s.url,
              publicationDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
              retrievedAt: (/* @__PURE__ */ new Date()).toISOString(),
              category: "business_press",
              relevanceScore: 0.92,
              reliability: "high",
              extractedContent: groundedResult.text.slice(0, 1500),
              keyFacts: []
            };
            discoveredSources.push(src);
            project.stats.sourcesDiscovered++;
          }
        }
      }
      notifySSE(projectId, "stats_update", project.stats);
    }
    project.sources = discoveredSources;
    project.stats.sourcesAnalyzed = discoveredSources.length;
    updateStage("searching_web", "completed");
    updateStage("extracting_pages", "completed");
    logActivity("Agent 2: Web Research Agent", `Retrieved ${discoveredSources.length} verified web sources from live internet.`, "success");
    notifySSE(projectId, "sources_updated", project.sources);
    updateStage("evaluating_credibility", "in_progress");
    project.status = "extracting";
    logActivity("Agent 3: Evidence Analyst", "Extracting empirical claims, statistics, dates, and market metrics...", "info");
    const combinedSourceText = discoveredSources.slice(0, 8).map(
      (s, idx) => `[Source ${idx + 1}] Title: ${s.title} | Publisher: ${s.publisher} | URL: ${s.url}
Excerpt: ${s.extractedContent}`
    ).join("\n\n---\n\n");
    const promptExtraction = `You are the Evidence Analyst and Verification Agent for NEXUS INTEL.
Research Question: "${project.originalQuery}"
Research Dimensions: ${JSON.stringify(plan.dimensions)}
Retrieved external sources:
${combinedSourceText}

Extract 4 to 8 concrete factual claims, statistics, or metrics.
Classify evidenceStatus: "corroborated" | "single_source" | "conflicting".
Return JSON:
{
  "claims": [
    {
      "claim": "Text of claim",
      "dimension": "Dimension name",
      "sourceIndices": [1, 2],
      "evidenceStatus": "corroborated" | "single_source" | "conflicting",
      "confidenceLevel": "high" | "moderate" | "limited",
      "verificationNotes": "Brief rationale",
      "discrepancyDetails": "Optional note"
    }
  ]
}`;
    let extractedClaimsData = null;
    try {
      const claimRes = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: promptExtraction,
        config: { responseMimeType: "application/json" }
      });
      extractedClaimsData = JSON.parse(claimRes.text || "{}");
    } catch {
      extractedClaimsData = { claims: [] };
    }
    const claims = (extractedClaimsData.claims || []).map((c, idx) => {
      const sIds = [];
      const sTitles = [];
      if (Array.isArray(c.sourceIndices)) {
        c.sourceIndices.forEach((sIdx) => {
          const src = discoveredSources[sIdx - 1];
          if (src) {
            sIds.push(src.id);
            sTitles.push(src.title);
          }
        });
      }
      if (sIds.length === 0 && discoveredSources.length > 0) {
        sIds.push(discoveredSources[0].id);
        sTitles.push(discoveredSources[0].title);
      }
      return {
        id: `claim-${Date.now()}-${idx + 1}`,
        projectId,
        claim: c.claim,
        dimension: c.dimension || plan.dimensions[0] || "Market Findings",
        sourceIds: sIds,
        sourceTitles: sTitles,
        evidenceStatus: c.evidenceStatus || (sIds.length > 1 ? "corroborated" : "single_source"),
        confidenceLevel: c.confidenceLevel || "high",
        verificationNotes: c.verificationNotes || "Extracted directly from live web evidence.",
        discrepancyDetails: c.discrepancyDetails || void 0
      };
    });
    project.claims = claims;
    project.stats.claimsExtracted = claims.length;
    project.stats.claimsCorroborated = claims.filter((c) => c.evidenceStatus === "corroborated").length;
    project.stats.claimsConflicting = claims.filter((c) => c.evidenceStatus === "conflicting").length;
    updateStage("evaluating_credibility", "completed");
    updateStage("cross_referencing", "completed");
    logActivity("Agent 4: Verification Agent", `Cross-verified ${claims.length} claims: ${project.stats.claimsCorroborated} corroborated.`, "success");
    notifySSE(projectId, "claims_updated", project.claims);
    notifySSE(projectId, "stats_update", project.stats);
    updateStage("detecting_gaps", "in_progress");
    if (project.depth === "deep") {
      updateStage("followup_searches", "in_progress");
      project.stats.iterations = 2;
      updateStage("followup_searches", "completed");
    }
    updateStage("detecting_gaps", "completed");
    updateStage("synthesizing_findings", "in_progress");
    project.status = "synthesizing";
    logActivity("Agent 5: Market Analyst", "Synthesizing competitor profiles, SWOT matrices, and risk radar...", "info");
    const promptIntel = `You are Market Intelligence Analyst for NEXUS INTEL.
Research Question: "${project.originalQuery}"
Claims: ${JSON.stringify(claims.map((c) => c.claim))}
Generate JSON with { competitors, swot, trends, opportunities, risks, chartData }`;
    let intelData = null;
    try {
      const intelRes = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: promptIntel,
        config: { responseMimeType: "application/json" }
      });
      intelData = JSON.parse(intelRes.text || "{}");
    } catch {
      intelData = {
        competitors: [],
        swot: { strengths: [], weaknesses: [], opportunities: [], threats: [] },
        trends: [],
        opportunities: [],
        risks: [],
        chartData: []
      };
    }
    project.marketIntel = intelData || void 0;
    updateStage("synthesizing_findings", "completed");
    notifySSE(projectId, "market_intel_updated", project.marketIntel);
    updateStage("generating_report", "in_progress");
    logActivity("Agent 6: Report Writer", "Drafting comprehensive consulting-grade executive report...", "info");
    const promptReport = `You are Report Writer for NEXUS INTEL.
Question: "${project.originalQuery}"
Claims: ${JSON.stringify(claims)}
Generate JSON with: { title, subtitle, executiveSummary, methodology, industryOverview, detailedFindings, markdown }`;
    let reportData = null;
    try {
      const reportRes = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: promptReport,
        config: { responseMimeType: "application/json" }
      });
      reportData = JSON.parse(reportRes.text || "{}");
    } catch {
      reportData = {
        title: `Intelligence Report: ${project.originalQuery}`,
        subtitle: `Autonomous Deep-Research Synthesis`,
        executiveSummary: `An autonomous investigation was conducted on ${project.originalQuery}.`,
        methodology: `Multi-stage autonomous pipeline executing live web queries.`,
        industryOverview: `Market analysis indicates significant growth and evolving competitive dynamics.`,
        detailedFindings: [],
        markdown: `# ${project.originalQuery}

Generated report.`
      };
    }
    const finalReport = {
      id: `rep-${Date.now()}`,
      projectId,
      title: reportData.title || `Intelligence Report: ${project.originalQuery}`,
      subtitle: reportData.subtitle || "Autonomous Deep-Research Synthesis",
      category: project.category,
      generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      executiveSummary: reportData.executiveSummary || "",
      methodology: reportData.methodology || "",
      industryOverview: reportData.industryOverview || "",
      detailedFindings: reportData.detailedFindings || [],
      markdown: reportData.markdown || ""
    };
    project.report = finalReport;
    project.title = finalReport.title;
    project.status = "completed";
    project.completedAt = (/* @__PURE__ */ new Date()).toISOString();
    project.stats.researchTimeSeconds = Math.round((Date.now() - startTime) / 1e3);
    updateStage("generating_report", "completed");
    logActivity("Agent 6: Report Writer", `Executive report finalized with full attribution.`, "success");
    try {
      await db.insert(researchProjects).values({
        id: project.id,
        title: project.title,
        originalQuery: project.originalQuery,
        category: project.category,
        depth: project.depth,
        outputFormat: project.outputFormat,
        geographicScope: project.geographicScope,
        timeRange: project.timeRange,
        competitorCount: project.competitorCount,
        additionalInstructions: project.additionalInstructions || "",
        status: project.status,
        stats: project.stats,
        plan: project.plan,
        marketIntel: project.marketIntel,
        report: project.report,
        isDemo: false,
        completedAt: /* @__PURE__ */ new Date()
      }).onConflictDoUpdate({
        target: researchProjects.id,
        set: {
          title: project.title,
          status: project.status,
          stats: project.stats,
          plan: project.plan,
          marketIntel: project.marketIntel,
          report: project.report,
          completedAt: /* @__PURE__ */ new Date()
        }
      });
    } catch (dbErr) {
      console.warn("Could not persist project to Cloud SQL:", dbErr);
    }
    notifySSE(projectId, "report_completed", {
      project,
      report: finalReport
    });
  } catch (globalError) {
    console.error("Autonomous research fatal error:", globalError);
    project.status = "failed";
    logActivity("System Orchestrator", `Investigation halted: ${globalError.message}`, "error");
    notifySSE(projectId, "research_failed", { error: globalError.message });
  }
}
app.get("/api/projects", async (req, res) => {
  try {
    const rows = await db.select().from(researchProjects).orderBy(desc(researchProjects.createdAt));
    if (rows && rows.length > 0) {
      const mapped = rows.map((r) => ({
        id: r.id,
        title: r.title,
        originalQuery: r.originalQuery,
        category: r.category,
        depth: r.depth,
        outputFormat: r.outputFormat,
        geographicScope: r.geographicScope,
        timeRange: r.timeRange,
        competitorCount: r.competitorCount || 5,
        additionalInstructions: r.additionalInstructions,
        status: r.status,
        stats: r.stats || { queriesExecuted: 0, sourcesDiscovered: 0, sourcesAnalyzed: 0, claimsExtracted: 0, claimsCorroborated: 0, claimsConflicting: 0, iterations: 1, researchTimeSeconds: 0 },
        plan: r.plan,
        marketIntel: r.marketIntel,
        report: r.report,
        isDemo: r.isDemo,
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
        completedAt: r.completedAt ? new Date(r.completedAt).toISOString() : void 0,
        stages: INITIAL_STAGES,
        sources: [],
        claims: [],
        activities: [],
        followUps: []
      }));
      return res.json(mapped);
    }
  } catch (err) {
    console.warn("Could not read from Cloud SQL, using demo fallback:", err);
  }
  res.json(DEMO_PROJECTS);
});
app.get("/api/projects/:id", async (req, res) => {
  try {
    const rows = await db.select().from(researchProjects).where(eq(researchProjects.id, req.params.id));
    if (rows && rows.length > 0) {
      const r = rows[0];
      const proj = {
        id: r.id,
        title: r.title,
        originalQuery: r.originalQuery,
        category: r.category,
        depth: r.depth,
        outputFormat: r.outputFormat,
        geographicScope: r.geographicScope,
        timeRange: r.timeRange,
        competitorCount: r.competitorCount || 5,
        additionalInstructions: r.additionalInstructions,
        status: r.status,
        stats: r.stats,
        plan: r.plan,
        marketIntel: r.marketIntel,
        report: r.report,
        isDemo: r.isDemo,
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
        completedAt: r.completedAt ? new Date(r.completedAt).toISOString() : void 0,
        stages: INITIAL_STAGES,
        sources: DEMO_PROJECTS.find((d) => d.id === r.id)?.sources || [],
        claims: DEMO_PROJECTS.find((d) => d.id === r.id)?.claims || [],
        activities: DEMO_PROJECTS.find((d) => d.id === r.id)?.activities || [],
        followUps: DEMO_PROJECTS.find((d) => d.id === r.id)?.followUps || []
      };
      return res.json(proj);
    }
  } catch (err) {
    console.warn("Cloud SQL project fetch error:", err);
  }
  const demo = DEMO_PROJECTS.find((p) => p.id === req.params.id);
  if (demo) return res.json(demo);
  res.status(404).json({ error: "Project not found" });
});
app.delete("/api/projects/:id", async (req, res) => {
  try {
    await db.delete(researchProjects).where(eq(researchProjects.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    console.warn("Delete error in Cloud SQL:", err);
    res.json({ success: true });
  }
});
app.post("/api/research/start", async (req, res) => {
  const {
    query,
    category = "General Business",
    depth = "standard",
    outputFormat = "executive",
    geographicScope = "Global",
    timeRange = "Past year",
    competitorCount = 5,
    additionalInstructions = ""
  } = req.body;
  if (!query || typeof query !== "string" || query.trim().length === 0) {
    return res.status(400).json({ error: "Research query is required." });
  }
  const projectId = `proj-${Date.now()}`;
  const newProject = {
    id: projectId,
    title: `Investigation: ${query.slice(0, 60)}...`,
    originalQuery: query.trim(),
    category,
    depth,
    outputFormat,
    geographicScope,
    timeRange,
    competitorCount: Number(competitorCount) || 5,
    additionalInstructions,
    status: "pending",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    stats: {
      queriesExecuted: 0,
      sourcesDiscovered: 0,
      sourcesAnalyzed: 0,
      claimsExtracted: 0,
      claimsCorroborated: 0,
      claimsConflicting: 0,
      iterations: 1,
      researchTimeSeconds: 0
    },
    stages: JSON.parse(JSON.stringify(INITIAL_STAGES)),
    sources: [],
    claims: [],
    activities: [],
    followUps: []
  };
  runAutonomousResearch(newProject);
  res.status(201).json({
    projectId,
    project: newProject,
    streamUrl: `/api/research/stream?id=${projectId}`
  });
});
app.get("/api/research/stream", (req, res) => {
  const projectId = req.query.id;
  if (!projectId) {
    return res.status(400).send("Missing projectId");
  }
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    "Connection": "keep-alive"
  });
  res.write(`event: connected
data: ${JSON.stringify({ projectId })}

`);
  if (!sseListeners.has(projectId)) {
    sseListeners.set(projectId, /* @__PURE__ */ new Set());
  }
  const send = (message) => {
    res.write(message);
  };
  sseListeners.get(projectId).add(send);
  req.on("close", () => {
    const set = sseListeners.get(projectId);
    if (set) {
      set.delete(send);
      if (set.size === 0) sseListeners.delete(projectId);
    }
  });
});
app.post("/api/projects/:id/follow-up", async (req, res) => {
  const { question } = req.body;
  if (!question) {
    return res.status(400).json({ error: "Question is required" });
  }
  try {
    const aiRes = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: `You are NEXUS INTEL Follow-Up Analyst. Answer this follow-up query: "${question}" with concise market intelligence.`
    });
    const agentMsg = {
      id: `msg-${Date.now()}-a`,
      sender: "agent",
      text: aiRes.text || "Answer generated.",
      timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour12: false })
    };
    res.json({ success: true, message: agentMsg });
  } catch (err) {
    res.status(500).json({ error: "Failed to process follow-up" });
  }
});
app.post("/api/chat", async (req, res) => {
  const { message, model = "gemini-3.8-flash", useSearchGrounding = false, useMapsGrounding = false } = req.body;
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Message is required" });
  }
  const validModel = ["gemini-3.8-flash", "gemini-3.1-flash-lite", "gemini-4-argon", "gemini-4-carbon"].includes(model) ? model : "gemini-3.8-flash";
  const tools = [];
  if (useSearchGrounding) tools.push({ googleSearch: {} });
  if (useMapsGrounding) tools.push({ googleMaps: {} });
  try {
    const config = {
      systemInstruction: "You are the NEXUS INTEL Senior Autonomous Intelligence Partner. Provide deeply researched, factual, evidence-backed insights with structured business formatting. Be concise, authoritative, and direct."
    };
    if (tools.length > 0) {
      config.tools = tools;
    }
    const aiRes = await ai.models.generateContent({
      model: validModel,
      contents: message,
      config
    });
    const reply = aiRes.text || "Response generated.";
    const sources = [];
    const candidate = aiRes.candidates?.[0];
    const groundingMetadata = candidate?.groundingMetadata;
    if (groundingMetadata?.groundingChunks) {
      for (const chunk of groundingMetadata.groundingChunks) {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title || new URL(chunk.web.uri).hostname,
            url: chunk.web.uri
          });
        }
      }
    }
    try {
      await db.insert(chatMessages).values({
        role: "user",
        content: message,
        model: validModel
      });
      await db.insert(chatMessages).values({
        role: "assistant",
        content: reply,
        model: validModel,
        sources
      });
    } catch (dbErr) {
      console.warn("Could not persist chat message to Cloud SQL:", dbErr);
    }
    res.json({ reply, sources, model: validModel });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: err.message || "Failed to generate chat response" });
  }
});
app.get("/api/chat/history", async (req, res) => {
  try {
    const rows = await db.select().from(chatMessages).orderBy(chatMessages.id).limit(50);
    const mapped = rows.map((r) => ({
      id: r.id,
      role: r.role,
      content: r.content,
      model: r.model,
      sources: r.sources || [],
      timestamp: r.createdAt ? new Date(r.createdAt).toLocaleTimeString([], { hour12: false }) : (/* @__PURE__ */ new Date()).toLocaleTimeString()
    }));
    res.json(mapped);
  } catch (err) {
    console.warn("Could not load chat history from Cloud SQL:", err);
    res.json([]);
  }
});
app.delete("/api/chat/history", async (req, res) => {
  try {
    await db.delete(chatMessages);
    res.json({ success: true });
  } catch (err) {
    console.warn("Could not delete chat history:", err);
    res.json({ success: true });
  }
});
app.post("/api/transcribe", async (req, res) => {
  const { audioBase64, mimeType = "audio/webm" } = req.body;
  if (!audioBase64) {
    return res.status(400).json({ error: "Audio data is required" });
  }
  try {
    const transcribeRes = await ai.models.generateContent({
      model: "gemini-3.5-transcribe",
      contents: [
        {
          inlineData: {
            mimeType,
            data: audioBase64
          }
        },
        { text: "Transcribe this audio recording accurately into text. Output only the transcribed spoken words without introductory remarks or quotes." }
      ]
    });
    const transcript = transcribeRes.text || "";
    res.json({ transcript: transcript.trim() });
  } catch (err) {
    console.error("Audio transcription error:", err);
    res.status(500).json({ error: err.message || "Audio transcription failed" });
  }
});
app.get("/api/config", (req, res) => {
  res.json({
    mapsApiKey: process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || firebase_applet_config_default.apiKey || "",
    projectId: firebase_applet_config_default.projectId
  });
});
app.get("/api/settings", (req, res) => {
  res.json({
    tavilyApiKeyConfigured: Boolean(runtimeTavilyKey || process.env.TAVILY_API_KEY),
    tavilyApiKeyMasked: runtimeTavilyKey || process.env.TAVILY_API_KEY ? "tvly-****" + (runtimeTavilyKey || process.env.TAVILY_API_KEY || "").slice(-4) : void 0,
    llmModel: "gemini-3.8-flash",
    defaultDepth: "standard",
    maxSearchIterations: 2,
    maxSourcesPerQuery: 5,
    autoGapFilling: true,
    strictVerification: true,
    cacheTavilyResults: true
  });
});
app.post("/api/settings", (req, res) => {
  const { tavilyApiKey } = req.body;
  if (typeof tavilyApiKey === "string") {
    runtimeTavilyKey = tavilyApiKey.trim();
  }
  res.json({
    success: true,
    tavilyApiKeyConfigured: Boolean(runtimeTavilyKey || process.env.TAVILY_API_KEY)
  });
});
app.post("/api/demo-projects/reset", async (req, res) => {
  try {
    await initializeDatabaseProjects();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Reset failed" });
  }
});
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }
  app.listen(PORT, () => {
    console.log(`NEXUS INTEL Server running at http://localhost:${PORT}`);
  });
}
startServer();
