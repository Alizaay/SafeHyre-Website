import test from "node:test";
import assert from "node:assert/strict";
import { galleryFromShot, imageList, migrateContentMedia, migrateHeroCard, migrateShot } from "./media.js";

test("keeps a single saved picture as the first gallery item", () => {
  assert.deepEqual(imageList(undefined, "/hero/hero-portrait.webp", "Portrait"), [
    { src: "/hero/hero-portrait.webp", alt: "Portrait" },
  ]);
});

test("keeps an empty alt on an extra picture instead of copying the first alt", () => {
  assert.deepEqual(
    imageList(
      [
        { src: "/one.webp", alt: "One" },
        { src: "/two.webp", alt: "" },
      ],
      "/one.webp",
      "One",
    ),
    [
      { src: "/one.webp", alt: "One" },
      { src: "/two.webp", alt: "" },
    ],
  );
});

test("prefers a saved pictures array over the legacy single field", () => {
  assert.deepEqual(
    imageList(
      [
        { src: "/one.webp", alt: "One" },
        { src: "/two.webp", alt: "Two" },
      ],
      "/legacy.webp",
      "Legacy",
    ),
    [
      { src: "/one.webp", alt: "One" },
      { src: "/two.webp", alt: "Two" },
    ],
  );
});

test("mixes screenshots and demo videos in one sequence", () => {
  const items = galleryFromShot({
    src: "/shot.webp",
    alt: "Shot",
    images: [{ src: "/shot.webp", alt: "Shot" }],
    videos: [{ src: "/api/media/demo.mp4", title: "Walkthrough", poster: "/poster.webp" }],
  });
  assert.equal(items.length, 2);
  assert.equal(items[0].type, "image");
  assert.equal(items[1].type, "video");
  assert.equal(items[1].src, "/api/media/demo.mp4");
});

test("migrates software shots without dropping titles", () => {
  const shot = migrateShot({ src: "/a.webp", alt: "A", title: "File", caption: "Caption" });
  assert.equal(shot.images[0].src, "/a.webp");
  assert.deepEqual(shot.videos, []);
  assert.equal(shot.title, "File");
});

test("seeds the staff file card when older homepage content has no rows", () => {
  const hero = migrateHeroCard(
    { cardTitle: "Recruitment overview", checks: [{ label: "DBS check", status: "Complete" }] },
    {
      cardHeaderLabel: "Staff file",
      cardFileTitle: "Jordan P. · Residential support worker",
      fileRows: [{ label: "Enhanced DBS", note: "", status: "Verified", tone: "good" }],
    },
  );
  assert.equal(hero.cardHeaderLabel, "Staff file");
  assert.equal(hero.fileRows[0].label, "Enhanced DBS");
  assert.equal(hero.cardTitle, "Recruitment overview");
});

test("fills missing hero chips and keeps an empty saved chip list", () => {
  const seeded = migrateHeroCard({}, { cardChips: [{ text: "Ready to hire", tone: "good" }] });
  assert.equal(seeded.cardChips[0].text, "Ready to hire");
  const kept = migrateHeroCard({ cardChips: [] }, { cardChips: [{ text: "Ready to hire", tone: "good" }] });
  assert.deepEqual(kept.cardChips, []);
});

test("migrates old content documents in place", () => {
  const content = migrateContentMedia({
    home: { hero: { portraitSrc: "/hero.webp", portraitAlt: "Hero" }, optionalImage: { src: "/opt.webp", alt: "Opt" } },
    software: { shots: [{ src: "/s.webp", alt: "S", title: "S" }] },
    howItWorks: {},
    roles: {},
    sectors: {},
    plansPage: {},
    team: { members: [{ image: "/t.webp", imageAlt: "T" }] },
    blog: { posts: [{ image: "/b.webp", imageAlt: "B" }] },
    testimonials: { items: [{ image: "/e.webp", imageAlt: "E" }] },
    faq: {},
    contact: {},
    notFound: {},
  });
  assert.equal(content.home.hero.portraits[0].src, "/hero.webp");
  assert.equal(content.team.members[0].images[0].src, "/t.webp");
  assert.equal(content.blog.posts[0].image, "/b.webp");
});
