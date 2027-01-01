import { safeImageSrc } from "./safe.js";

export function asImageItem(value, fallbackAlt = "") {
  if (!value) return null;
  if (typeof value === "string") {
    const src = safeImageSrc(value);
    return src ? { src, alt: fallbackAlt || "" } : null;
  }
  if (typeof value === "object") {
    const src = safeImageSrc(value.src || value.image || "");
    if (!src) return null;
    if (value.alt != null) return { src, alt: String(value.alt) };
    if (value.imageAlt != null) return { src, alt: String(value.imageAlt) };
    return { src, alt: String(fallbackAlt || "") };
  }
  return null;
}

export function imageList(images, src, alt) {
  if (Array.isArray(images)) {
    const list = images.map((item) => asImageItem(item, alt)).filter(Boolean);
    if (list.length) return list;
  }
  const single = asImageItem(typeof images === "object" && !Array.isArray(images) ? images : src, alt);
  if (single) return single.alt || !alt ? [single] : [{ ...single, alt }];
  const fromSrc = asImageItem(src, alt);
  return fromSrc ? [fromSrc] : [];
}

export function videoList(videos) {
  if (!Array.isArray(videos)) return [];
  return videos
    .map((item) => {
      const src = safeImageSrc(item?.src || "");
      if (!src) return null;
      return {
        src,
        title: String(item?.title || ""),
        poster: safeImageSrc(item?.poster || ""),
        posterAlt: String(item?.posterAlt || item?.title || ""),
      };
    })
    .filter(Boolean);
}

export function galleryFromImages(images, src, alt) {
  return imageList(images, src, alt).map((item) => ({
    type: "image",
    src: item.src,
    alt: item.alt,
    title: item.alt,
  }));
}

export function galleryFromShot(shot) {
  const images = galleryFromImages(shot?.images, shot?.src, shot?.alt);
  const videos = videoList(shot?.videos).map((item) => ({
    type: "video",
    src: item.src,
    alt: item.title || shot?.alt || "Demo video",
    title: item.title || "Demo video",
    poster: item.poster,
  }));
  return [...images, ...videos];
}

export function firstImage(images, src, alt) {
  return imageList(images, src, alt)[0] || { src: "", alt: alt || "" };
}

function syncLegacy(target, images, srcKey, altKey) {
  const first = images[0] || { src: "", alt: "" };
  target[srcKey] = first.src;
  target[altKey] = first.alt;
}

const FILE_TONES = new Set(["good", "attention", "info"]);

export function migrateHeroCard(hero, fallback) {
  if (!hero) return hero;
  if (!hero.cardBrand) {
    const safe = hero.cardBrandSafe || fallback?.cardBrandSafe || "Safe";
    const hyre = hero.cardBrandHyre || fallback?.cardBrandHyre || "Hyre";
    hero.cardBrand = `${safe}${hyre}` || fallback?.cardBrand || "SafeHyre";
  }
  if (hero.badge == null) hero.badge = fallback?.badge || "";
  if (!hero.cardHeaderLabel) hero.cardHeaderLabel = fallback?.cardHeaderLabel || "Staff file";
  if (!hero.cardFileTitle) hero.cardFileTitle = fallback?.cardFileTitle || "Jordan P. · Residential support worker";
  if (!Array.isArray(hero.fileRows)) {
    hero.fileRows = cloneRows(fallback?.fileRows);
  } else {
    hero.fileRows = hero.fileRows.map((row) => ({
      label: String(row?.label || ""),
      note: String(row?.note || ""),
      status: String(row?.status || ""),
      tone: FILE_TONES.has(row?.tone) ? row.tone : "good",
    }));
  }
  if (!Array.isArray(hero.cardChips)) {
    hero.cardChips = cloneChips(fallback?.cardChips);
  } else {
    hero.cardChips = cloneChips(hero.cardChips);
  }
  return hero;
}

function cloneChips(chips) {
  return (chips || []).map((chip) => ({
    text: String(chip?.text || ""),
    tone: chip?.tone === "plain" ? "plain" : "good",
  }));
}

function cloneRows(rows) {
  return (rows || []).map((row) => ({
    label: String(row?.label || ""),
    note: String(row?.note || ""),
    status: String(row?.status || ""),
    tone: FILE_TONES.has(row?.tone) ? row.tone : "good",
  }));
}

export function migrateHero(hero, fallback) {
  if (!hero) return hero;
  const portraits = imageList(hero.portraits, hero.portraitSrc, hero.portraitAlt);
  const hasSaved = Array.isArray(hero.portraits) || Boolean(hero.portraitSrc);
  hero.portraits = portraits.length || hasSaved ? portraits : imageList(fallback?.portraits, fallback?.portraitSrc, fallback?.portraitAlt);
  syncLegacy(hero, hero.portraits, "portraitSrc", "portraitAlt");
  migrateHeroCard(hero, fallback);
  return hero;
}

export function migrateOptional(page) {
  if (!page) return page;
  page.optionalImages = imageList(page.optionalImages, page.optionalImage?.src, page.optionalImage?.alt);
  const first = page.optionalImages[0] || { src: "", alt: "" };
  page.optionalImage = { src: first.src, alt: first.alt };
  return page;
}

export function migrateShot(shot) {
  if (!shot) return shot;
  shot.images = imageList(shot.images, shot.src, shot.alt);
  const first = shot.images[0] || { src: "", alt: shot.alt || "" };
  shot.src = first.src;
  shot.alt = first.alt || shot.alt || "";
  shot.videos = videoList(shot.videos);
  return shot;
}

export function migrateCardImages(item, srcKey = "image", altKey = "imageAlt") {
  if (!item) return item;
  item.images = imageList(item.images, item[srcKey], item[altKey]);
  syncLegacy(item, item.images, srcKey, altKey);
  return item;
}

export function migrateContentMedia(content, defaults) {
  if (!content) return content;
  migrateHero(content.home?.hero, defaults?.home?.hero);
  for (const key of [
    "home",
    "software",
    "howItWorks",
    "roles",
    "sectors",
    "plansPage",
    "team",
    "blog",
    "testimonials",
    "faq",
    "contact",
    "notFound",
  ]) {
    migrateOptional(content[key]);
  }
  content.software.shots = (content.software?.shots || []).map((shot) => migrateShot({ ...shot }));
  content.team.members = (content.team?.members || []).map((item) => migrateCardImages({ ...item }));
  content.blog.posts = (content.blog?.posts || []).map((item) => migrateCardImages({ ...item }));
  content.testimonials.items = (content.testimonials?.items || []).map((item) => migrateCardImages({ ...item }));
  return content;
}
