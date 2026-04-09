/**
 * config.js — Pillar definitions
 * ================================
 * Edit this file to customise the Gigamap content.
 * Each key becomes a sector arc. Angles are auto-calculated.
 *
 * Structure per pillar:
 *   color      — hex colour for the sector
 *   prefix     — 2-letter code used in element IDs
 *   desc       — short description shown on hover
 *   badges[]   — 4 sub-themes (numbered 1–4 in the ring)
 *   blocks[]   — 4 category blocks (labeled with prefix + number)
 *   bar_labels — 5 metric types (rendered as coloured vertical bars)
 *   dots[]     — 12 data-point labels (repeated across 3 rows = 36 dots)
 */

const PILLARS = {

  "Growth Strategy": {
    color: "#1a2a5e",
    prefix: "GS",
    desc: "Pricing models, product portfolio, market expansion, conversion levers",
    badges: [
      { label: "Dynamic Pricing",   desc: "ML-driven price optimisation" },
      { label: "Product Portfolio",  desc: "Add-on and upsell products" },
      { label: "Market Expansion",   desc: "New regions and verticals" },
      { label: "Conversion Levers",  desc: "Funnel drop-off reduction" },
    ],
    blocks: [
      { label: "GS1", desc: "Price optimisation" },
      { label: "GS2", desc: "Product revenue" },
      { label: "GS3", desc: "Market growth" },
      { label: "GS4", desc: "Conversion funnel" },
    ],
    bar_labels: ["Risk", "Growth", "Quality", "Efficiency", "Baseline"],
    dots: [
      "Base price", "Margin", "FX impact", "Attach rate", "Upsell rev", "Cross-sell",
      "Add-on", "New region", "Vertical", "Unit profit", "Conv rate", "Drop-off",
    ],
  },

  "User Experience": {
    color: "#33bce1",
    prefix: "UX",
    desc: "Checkout success, error reduction, search relevance, mobile performance",
    badges: [
      { label: "Checkout Success",  desc: "End-to-end payment conversion" },
      { label: "Error Reduction",   desc: "System and integration failure rates" },
      { label: "Search Relevance",  desc: "Result accuracy and speed" },
      { label: "Mobile Performance", desc: "App and responsive web metrics" },
    ],
    blocks: [
      { label: "UX1", desc: "Checkout flow" },
      { label: "UX2", desc: "Error handling" },
      { label: "UX3", desc: "Search quality" },
      { label: "UX4", desc: "Mobile experience" },
    ],
    bar_labels: ["Risk", "Growth", "Quality", "Efficiency", "Baseline"],
    dots: [
      "Auth rate", "Error rate", "Gateway A", "Gateway B", "API err", "Timeout",
      "Latency", "Search P50", "Relevance", "App conv", "Mobile speed", "Bounce",
    ],
  },

  "Operational Excellence": {
    color: "#5a7a9a",
    prefix: "OE",
    desc: "Workflow automation, reconciliation, fraud prevention, SLA tracking",
    badges: [
      { label: "Workflow Automation", desc: "Auto-processing pipelines" },
      { label: "Reconciliation",      desc: "Financial matching accuracy" },
      { label: "Fraud Prevention",     desc: "Risk scoring and loss reduction" },
      { label: "SLA Management",       desc: "Response time and queue health" },
    ],
    blocks: [
      { label: "OE1", desc: "Workflow automation" },
      { label: "OE2", desc: "Recon accuracy" },
      { label: "OE3", desc: "Fraud & risk" },
      { label: "OE4", desc: "SLA management" },
    ],
    bar_labels: ["Risk", "Growth", "Quality", "Efficiency", "Baseline"],
    dots: [
      "Auto-process", "Auto-cancel", "Queue SLA", "Match rate", "Recon acc", "Fraud loss",
      "Chargeback", "Escalation", "Amend auto", "Refund auto", "Response SLA", "Detection",
    ],
  },

  "Strategic Partnerships": {
    color: "#2a8ab5",
    prefix: "SP",
    desc: "Partner programs, channel distribution, B2B, affiliate network",
    badges: [
      { label: "Loyalty Programs",   desc: "Partner engagement and growth" },
      { label: "Channel Distribution", desc: "Multi-channel activation" },
      { label: "Marketplace",         desc: "Aggregator and platform channels" },
      { label: "B2B & Affiliates",    desc: "Enterprise and affiliate network" },
    ],
    blocks: [
      { label: "SP1", desc: "Loyalty program" },
      { label: "SP2", desc: "Channel distribution" },
      { label: "SP3", desc: "Marketplace" },
      { label: "SP4", desc: "B2B & affiliates" },
    ],
    bar_labels: ["Risk", "Growth", "Quality", "Efficiency", "Baseline"],
    dots: [
      "Partner vol", "Partner margin", "Partner NPS", "Channel act", "Channel rev", "CPA",
      "Platform vol", "ROAS", "Affiliate", "B2B orders", "B2B growth", "Net score",
    ],
  },
};
