export const insights = [
  {
    id: 1,
    slug: "what-five-agencies-really-cost-you",
    category: "Brand Systems",
    title: "What five agencies really cost you",
    excerpt:
      "Every handoff between agencies, freelancers and platforms adds delay, rework and drift. Here is where the real cost of a fragmented team shows up.",
    date: "2026-09-18",
    author: "Visiūm Studios",
    image: "/assets/img/five-vendors.svg",
    cover: "vendors",
    featured: true,
    body: [
      {
        type: "p",
        text: "Hiring five agencies can look efficient when each brings a specialist skill. The cost appears in the time spent aligning briefs, reviewing overlapping work and resolving conflicting decisions.",
      },
      { type: "h2", text: "The cost of every handoff" },
      {
        type: "p",
        text: "When every piece of communication is made from scratch, each one drifts a little. Colors shift, tone wanders, layouts change with whoever made them. A system removes those decisions so the work can be about the message instead.",
      },
      {
        type: "quote",
        text: "Every handoff takes time. Clear ownership makes that time easier to manage.",
      },
      { type: "h2", text: "Where the budget goes" },
      {
        type: "p",
        text: "Beyond agency fees, account for briefing, meetings, approvals and revisions. When ownership is unclear, your team spends time translating decisions between suppliers.",
      },
      { type: "h3", text: "Track the hidden hours" },
      {
        type: "p",
        text: "Track the hours spent coordinating each deliverable. Include the time your own team spends reviewing work and repeating context.",
      },
      {
        type: "image",
        src: "/assets/portfolio_images/Rallow/J - P10.png",
        alt: "Brand system applied across touchpoints",
        caption: "A shared system can help suppliers work consistently.",
      },
      { type: "h2", text: "Reduce the cost of coordination" },
      {
        type: "p",
        text: "A shared brief, clear ownership and consistent brand guidelines can reduce rework. Compare the full cost of coordination when evaluating your agency mix.",
      },
    ],
  },
  {
    id: 2,
    slug: "one-brief-for-your-brand-website-and-content",
    category: "Visual Identity",
    title: "One brief for your brand, website and content",
    excerpt:
      "When strategy, design and content begin from separate briefs, the results rarely fit together. One brief keeps every deliverable pointing at the same goal.",
    date: "2026-09-11",
    author: "Visiūm Studios",
    image: "/assets/img/one-brief.svg",
    cover: "brief",
    body: [
      {
        type: "p",
        text: "A shared brief gives brand, website and content teams the same starting point. Define the audience, the goal and the action you want people to take before deciding what each channel needs.",
      },
      { type: "h2", text: "Agree on the goal first" },
      {
        type: "p",
        text: "Set a clear priority for the project. If the goal is to generate qualified enquiries, the identity, website journey and editorial plan should all support that outcome.",
      },
      {
        type: "quote",
        text: "If it only works at full size on a white background, it is a drawing, not an identity.",
      },
      { type: "h3", text: "Give each channel a role" },
      {
        type: "p",
        text: "Use the brand to establish a recognizable voice, the website to guide decisions and content to answer the questions people ask along the way.",
      },
      { type: "h2", text: "Review the work together" },
      {
        type: "p",
        text: "Review early concepts together. A shared checkpoint helps uncover gaps between the promise of the brand and the experience of the website.",
      },
    ],
  },
  {
    id: 3,
    slug: "before-you-bring-everything-under-one-roof",
    category: "Digital",
    title:
      "Before you bring everything under one roof",
    excerpt:
      "Moving to one studio can simplify everything, if it is the right fit. These are the questions that separate a true partner from a bigger vendor.",
    date: "2026-09-04",
    author: "Visiūm Studios",
    image: "/assets/img/five-vendors.svg",
    cover: "consolidate",
    body: [
      {
        type: "p",
        text: "Bringing creative work under one roof can simplify decisions and reduce handoffs. Before consolidating, consider which skills you need, how the studio works and who will own the decisions.",
      },
      { type: "h2", text: "Check the breadth of the team" },
      {
        type: "p",
        text: "Ask how brand, design and development specialists work together. Look for clear ownership and examples of how a shared direction survives across disciplines.",
      },
      {
        type: "quote",
        text: "A good partnership makes ownership, expectations and costs clear.",
      },
      { type: "h3", text: "Agree on how decisions are made" },
      {
        type: "p",
        text: "Set expectations for approvals, feedback and changes in scope. Agree on who makes the final call when priorities compete.",
      },
      { type: "h2", text: "Plan for the long term" },
      {
        type: "p",
        text: "Discuss ongoing support, access to working files and how priorities will be reviewed. A good partnership should leave your team with a clear understanding of the process and its costs.",
      },
    ],
  },
];

export const sortedInsights = [...insights].sort(
  (a, b) => new Date(b.date) - new Date(a.date),
);

export const categories = [...new Set(insights.map((i) => i.category))];

// Stored as ISO strings so sorting is reliable; formatted for display here
export const formatDate = (iso) =>
  new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

export const legacyInsightSlugs = {
  "what-five-agencies-really-cost-you": "what-five-agencies-really-cost-you",
  "one-brief-for-your-brand-website-and-content": "one-brief-for-your-brand-website-and-content",
  "before-you-bring-everything-under-one-roof": "before-you-bring-everything-under-one-roof",
};

export const getInsight = (slug) =>
  insights.find((i) => i.slug === (legacyInsightSlugs[slug] ?? slug));

// Wraps around, so Previous and Next always exist
export function getAdjacent(slug) {
  const list = sortedInsights;
  const i = list.findIndex((a) => a.slug === slug);
  return {
    prev: list[(i - 1 + list.length) % list.length],
    next: list[(i + 1) % list.length],
  };
}

export function getRelated(slug, limit = 2) {
  const current = getInsight(slug);
  const others = sortedInsights.filter((a) => a.slug !== slug);
  const same = others.filter((a) => a.category === current?.category);
  const rest = others.filter((a) => a.category !== current?.category);
  return [...same, ...rest].slice(0, limit);
}
