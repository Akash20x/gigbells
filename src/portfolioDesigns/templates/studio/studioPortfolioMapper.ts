import type { Card } from "../../../misc/types";
import type { PublicPortfolioResponse } from "../../portfolioDesignTypes";
import { socialPlatformLabel } from "../../../misc/socialPlatforms";

export const plain = (value?: string | null) =>
  (value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

export const link = (value?: string | null) => {
  const input = value?.trim();
  if (!input) return null;
  const candidate = /^[\w-]+(?:\.[\w-]+)+(?:[/:?#].*)?$/i.test(input) ? `https://${input}` : input;
  if (!/^https?:\/\//i.test(candidate)) return null;
  try {
    return new URL(candidate).href;
  } catch {
    return null;
  }
};

export const hasDetail = (card: Card) =>
  Boolean(
    card.isSubPage &&
      (plain(card.subPage?.description) ||
        plain(card.subPage?.functionality) ||
        card.subPage?.tags?.some(plain) ||
        card.subPage?.images?.some((image) => image.url) ||
        link(card.subPage?.link?.code) ||
        link(card.subPage?.link?.live)),
  );

export const dateRange = (start?: string, end?: string) => [start, end].filter(Boolean).join(" – ");

const starterKey = (value?: string) => plain(value).toLowerCase().replace(/\s+([.!?])/g, "$1");
export const modelFrom = (data: PublicPortfolioResponse) => {
  const p = data.profile;
  const description = starterKey(p?.description) === "this is your headline. introduce yourself 😍" ? "" : p?.description || "";
  const about = starterKey(p?.about) === "describe yourself, share your experience, and highlight what you do" ? "" : p?.about || "";
  const collections = (data.portfolio?.collections || [])
    .filter((collection) => collection.isPublished !== false)
    .map((collection) => ({
      ...collection,
      cards: collection.cards || [],
    }))
    .filter((collection) => collection.cards.length);
  const social = (p?.social || [])
    .flatMap((item) => {
      const url = link(item.link);
      if (!url) return [];
      const host = new URL(url).hostname.replace(/^www\./, "");
      return [{ label: item.platform ? socialPlatformLabel(item.platform) : host, url }];
    });
  const skills = (p?.skills || []).filter(plain);
  const positions = (p?.positions || []).filter(
    (item) => plain(item.title) || plain(item.company) || plain(item.description),
  );
  const education = (p?.educationRecords || []).filter(
    (item) => plain(item.title) || plain(item.description),
  );
  const services = (p?.services || []).filter(
    (item) => plain(item.name) || plain(item.description) || plain(item.deliverables) || plain(item.feeType),
  );
  return {
    name: p?.name?.trim() || p?.userName || "Portfolio",
    username: p?.userName || "",
    description,
    image: p?.image || "",
    location: p?.location || "",
    about,
    collections,
    social,
    skills,
    positions,
    education,
    services,
    hasContent: Boolean(
      p?.name ||
        plain(description) ||
        p?.location ||
        plain(about) ||
        collections.length ||
        social.length ||
        skills.length ||
        positions.length ||
        education.length ||
        services.length,
    ),
  };
};
