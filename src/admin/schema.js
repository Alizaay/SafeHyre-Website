const optionalPoints = {
  type: "list",
  label: "Key points",
  path: "optionalPoints",
  addLabel: "Add a key point",
  blank: { title: "", text: "" },
  itemLabel: (item, index) => item.title || `Key point ${index + 1}`,
  fields: [
    { type: "text", label: "Title", path: "title" },
    { type: "textarea", label: "Text", path: "text" },
  ],
};

export const ADMIN_PAGES = [
  {
    id: "home",
    label: "Home",
    path: "/",
    description: "Hero pictures, staff file card, headline, points, and optional extras.",
    sections: [
      {
        title: "Hero portraits and overview card",
        note: "Add more than one picture to show them as a slideshow.",
        fields: [
          { type: "images", label: "Portraits", path: "hero.portraits", src: "hero.portraitSrc", alt: "hero.portraitAlt" },
        ],
      },
      {
        title: "Hero card",
        fields: [
          { type: "text", label: "Brand text", path: "hero.cardBrand" },
          { type: "text", label: "Header label", path: "hero.cardHeaderLabel" },
          { type: "text", label: "Title", path: "hero.cardFileTitle" },
          { type: "text", label: "Badge text", path: "hero.badge" },
          {
            type: "list",
            label: "Floating chips",
            path: "hero.cardChips",
            addLabel: "Add a chip",
            blank: { text: "", tone: "good" },
            itemLabel: (item) => item.text,
            fields: [
              { type: "text", label: "Chip text", path: "text" },
              {
                type: "select",
                label: "Chip style",
                path: "tone",
                options: [
                  { value: "good", label: "Green" },
                  { value: "plain", label: "Plain" },
                ],
              },
            ],
          },
          {
            type: "list",
            label: "Rows",
            path: "hero.fileRows",
            addLabel: "Add a row",
            blank: { label: "", note: "", status: "", tone: "good" },
            itemLabel: (item) => item.label,
            fields: [
              { type: "text", label: "Label", path: "label" },
              { type: "text", label: "Note", path: "note" },
              { type: "text", label: "Status text", path: "status" },
              {
                type: "select",
                label: "Status type",
                path: "tone",
                options: [
                  { value: "good", label: "Good (green check)" },
                  { value: "attention", label: "Attention (red !)" },
                  { value: "info", label: "Info (amber i)" },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Hero text and points",
        fields: [
          { type: "text", label: "Small heading", path: "intro.kicker" },
          { type: "text", label: "Headline", path: "intro.heading" },
          { type: "textarea", label: "Intro text", path: "intro.body" },
          { type: "text", label: "Book a Demo button label", path: "intro.primaryCta" },
          { type: "text", label: "Second button label", path: "intro.secondaryCta" },
          { type: "strings", label: "Trust points", path: "intro.badges", addLabel: "Add a trust point" },
          { type: "text", label: "Side panel small heading", path: "intro.panelKicker" },
          { type: "text", label: "Side panel heading", path: "intro.panelHeading" },
          { type: "strings", label: "Side panel points", path: "intro.panelPoints", addLabel: "Add a point" },
          { type: "textarea", label: "Side panel note", path: "intro.panelNote" },
        ],
      },
      {
        title: "Optional extras",
        fields: [
          {
            type: "images",
            label: "Optional pictures",
            path: "optionalImages",
            objectPath: "optionalImage",
            src: "optionalImage.src",
            alt: "optionalImage.alt",
          },
          optionalPoints,
        ],
      },
    ],
  },
  {
    id: "plans",
    label: "Plans",
    path: "/plans",
    description: "Shared organisation plans shown on the homepage and Plans page.",
    sharedPlans: true,
    sections: [
      {
        title: "Plans page introduction",
        fields: [
          { type: "text", label: "Heading", path: "heading" },
          { type: "textarea", label: "Introduction", path: "lede" },
        ],
      },
    ],
  },
  {
    id: "software",
    label: "Software",
    path: "/software",
    description: "Page heading, screenshots, demo videos, and key highlights.",
    sections: [
      {
        title: "Page introduction",
        fields: [
          { type: "text", label: "Heading", path: "heading" },
          { type: "textarea", label: "Introduction", path: "lede" },
        ],
      },
      {
        title: "Software screenshots and demo videos",
        fields: [
          {
            type: "list",
            label: "Screenshots",
            path: "shots",
            addLabel: "Add a screenshot",
            blank: { src: "", alt: "", title: "", caption: "", images: [], videos: [] },
            itemLabel: (item) => item.title,
            fields: [
              { type: "images", label: "Screenshots", path: "images", src: "src", alt: "alt" },
              { type: "videos", label: "Demo videos", path: "videos" },
              { type: "text", label: "Title", path: "title" },
              { type: "textarea", label: "Caption", path: "caption" },
            ],
          },
        ],
      },
      {
        title: "Key highlights",
        fields: [
          {
            type: "list",
            label: "Highlights",
            path: "parts",
            addLabel: "Add a highlight",
            blank: { icon: "FileCheck2", term: "", means: "", holds: "" },
            itemLabel: (item) => item.term,
            fields: [
              { type: "text", label: "Title", path: "term" },
              { type: "textarea", label: "Summary", path: "means" },
              { type: "textarea", label: "Detail", path: "holds" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "team",
    label: "Team",
    path: "/team",
    description: "Page heading, team cards, and optional key points.",
    sections: [
      {
        title: "Page introduction",
        fields: [
          { type: "text", label: "Heading", path: "heading" },
          { type: "textarea", label: "Introduction", path: "lede" },
        ],
      },
      {
        title: "Team cards",
        fields: [
          {
            type: "list",
            label: "Team cards",
            path: "members",
            addLabel: "Add a team card",
            blank: { icon: "Users", name: "", image: "", imageAlt: "", images: [], definition: "", does: "" },
            itemLabel: (item) => item.name,
            fields: [
              { type: "text", label: "Role or title", path: "name" },
              { type: "images", label: "Pictures", path: "images", src: "image", alt: "imageAlt" },
              { type: "textarea", label: "Description", path: "definition" },
              { type: "textarea", label: "What they do", path: "does" },
            ],
          },
        ],
      },
      { title: "Optional key points", fields: [optionalPoints] },
    ],
  },
  {
    id: "blog",
    label: "Blog",
    path: "/blog",
    description: "Page heading, posts, and article pages.",
    sections: [
      {
        title: "Page introduction",
        fields: [
          { type: "text", label: "Heading", path: "heading" },
          { type: "textarea", label: "Introduction", path: "lede" },
        ],
      },
      {
        title: "Blog posts",
        fields: [
          {
            type: "list",
            label: "Posts",
            path: "posts",
            addLabel: "Add a blog post",
            blank: {
              slug: "",
              image: "",
              imageAlt: "",
              images: [],
              title: "New article",
              date: "",
              read: "4 min read",
              summary: "",
              sections: [{ heading: "", paragraphs: [""] }],
            },
            itemLabel: (item) => item.title,
            fields: [
              { type: "text", label: "Title", path: "title" },
              { type: "text", label: "Date", path: "date" },
              { type: "text", label: "Read time", path: "read" },
              { type: "textarea", label: "Summary", path: "summary" },
              { type: "images", label: "Cover pictures", path: "images", src: "image", alt: "imageAlt" },
              {
                type: "list",
                label: "Body",
                path: "sections",
                addLabel: "Add a section",
                blank: { heading: "", paragraphs: [""] },
                itemLabel: (item) => item.heading,
                fields: [
                  { type: "text", label: "Heading", path: "heading" },
                  { type: "strings", label: "Paragraphs", path: "paragraphs", addLabel: "Add a paragraph", multiline: true },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "testimonials",
    label: "Testimonials",
    path: "/testimonials",
    description: "Page heading and example situations.",
    sections: [
      {
        title: "Page introduction",
        fields: [
          { type: "text", label: "Heading", path: "heading" },
          { type: "textarea", label: "Introduction", path: "lede" },
        ],
      },
      {
        title: "Example situations",
        note: "Each card keeps the default “Example situation” label on the public page.",
        fields: [
          {
            type: "list",
            label: "Examples",
            path: "items",
            addLabel: "Add an example",
            blank: { role: "", image: "", imageAlt: "", images: [], situation: "", outcome: "" },
            itemLabel: (item) => item.role,
            fields: [
              { type: "text", label: "Role or title", path: "role" },
              { type: "images", label: "Pictures", path: "images", src: "image", alt: "imageAlt" },
              { type: "textarea", label: "Situation", path: "situation" },
              { type: "textarea", label: "Story", path: "outcome" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "faq",
    label: "FAQ",
    path: "/faq",
    description: "Page heading, questions, and answers.",
    sections: [
      {
        title: "Page introduction",
        fields: [
          { type: "text", label: "Heading", path: "heading" },
          { type: "textarea", label: "Introduction", path: "lede" },
        ],
      },
      {
        title: "Questions and answers",
        fields: [
          {
            type: "list",
            label: "Questions",
            path: "items",
            addLabel: "Add a question",
            blank: { q: "", a: "" },
            itemLabel: (item) => item.q,
            fields: [
              { type: "text", label: "Question", path: "q" },
              { type: "textarea", label: "Answer", path: "a" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    path: "/contact",
    description: "Page heading, demo link, emails, and contact details.",
    sections: [
      {
        title: "Page introduction",
        fields: [
          { type: "text", label: "Heading", path: "heading" },
          { type: "textarea", label: "Introduction", path: "lede" },
        ],
      },
      {
        title: "Contact details",
        fields: [
          { type: "link", label: "Booking link", path: "calendlyUrl" },
          { type: "text", label: "Sales email", path: "salesEmail" },
          { type: "text", label: "Support email", path: "supportEmail" },
          {
            type: "list",
            label: "Contact cards",
            path: "cards",
            addLabel: "Add a contact card",
            blank: { icon: "Mail", title: "", text: "", kind: "sales", cta: "" },
            itemLabel: (item) => item.title,
            fields: [
              { type: "text", label: "Title", path: "title" },
              { type: "textarea", label: "Text", path: "text" },
              {
                type: "select",
                label: "Card type",
                path: "kind",
                options: [
                  { value: "demo", label: "Book a demo" },
                  { value: "sales", label: "Sales email" },
                  { value: "support", label: "Support email" },
                ],
              },
            ],
          },
          optionalPoints,
        ],
      },
    ],
  },
];

export const PLAN_CATALOGUE_SECTIONS = [
  {
    title: "Shared organisation plans",
        note: "These plans appear on the homepage and the Plans page. Editing them changes only what this marketing website displays. It does not change billing, subscriptions, or plans in the SafeHyre software.",
    fields: [
      { type: "text", label: "Popular badge", path: "popularLabel" },
      {
        type: "list",
        label: "Contract terms",
        path: "terms",
        addLabel: "Add a term",
        blank: { id: "", label: "", short: "", savings: 0 },
        itemLabel: (item) => item.label,
        fields: [
          { type: "text", label: "Label", path: "label" },
          { type: "number", label: "Saving percent", path: "savings" },
        ],
      },
      {
        type: "list",
        label: "Plans",
        path: "items",
        addLabel: "Add a plan",
        blank: {
          id: "",
          name: "",
          description: "",
          applicants: "",
          popular: false,
          contactSales: false,
          prices: { rolling: 0, "1y": 0, "2y": 0, "3y": 0 },
          features: [""],
        },
        itemLabel: (item) => item.name,
        fields: [
          { type: "text", label: "Name", path: "name" },
          { type: "textarea", label: "Description", path: "description" },
          { type: "text", label: "Applicant limit", path: "applicants" },
          { type: "checkbox", label: "Most popular", path: "popular" },
          { type: "checkbox", label: "Contact sales instead of a price", path: "contactSales" },
          { type: "number", label: "Rolling monthly price", path: "prices.rolling" },
          { type: "number", label: "1-year monthly price", path: "prices.1y" },
          { type: "number", label: "2-year monthly price", path: "prices.2y" },
          { type: "number", label: "3-year monthly price", path: "prices.3y" },
          { type: "strings", label: "Feature points", path: "features", addLabel: "Add a feature" },
        ],
      },
      {
        type: "list",
        label: "Add-on packs",
        path: "packs",
        addLabel: "Add a pack",
        blank: { id: "", name: "", prices: { rolling: 0, "1y": 0, "2y": 0, "3y": 0 } },
        itemLabel: (item) => item.name,
        fields: [
          { type: "text", label: "Name", path: "name" },
          { type: "number", label: "Rolling monthly price", path: "prices.rolling" },
          { type: "number", label: "1-year price", path: "prices.1y" },
          { type: "number", label: "2-year price", path: "prices.2y" },
          { type: "number", label: "3-year price", path: "prices.3y" },
        ],
      },
    ],
  },
];
