import type { Card } from "../../../misc/types";
import type { PublicPortfolioResponse } from "../../portfolioDesignTypes";
import { socialPlatformLabel } from "../../../misc/socialPlatforms";
import { formatServicePrice } from "../../../misc/servicePricing";

export function plain(value?: string | null): string {
  return (value || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/\s+/g, " ").trim();
}

export function externalUrl(value?: string | null): string | null {
  const input = value?.trim();
  if (!input) return null;
  const candidate = /^[\w-]+(?:\.[\w-]+)+(?:[/:?#].*)?$/i.test(input) ? `https://${input}` : input;
  if (!/^https?:\/\//i.test(candidate)) return null;
  try {
    return new URL(candidate).href;
  } catch {
    return null;
  }
}

export function hasCardDetail(card: Card): boolean {
  return Boolean(
    card.isSubPage && (plain(card.subPage?.description) || plain(card.subPage?.functionality) ||
      card.subPage?.tags?.some(plain) || card.subPage?.images?.some((image) => image.url) ||
      externalUrl(card.subPage?.link?.code) || externalUrl(card.subPage?.link?.live)),
  );
}

export function cardTitle(card: Card): string {
  return plain(card.body);
}

export function dateRange(start?: string, end?: string): string {
  return [start, end].filter(Boolean).join(" – ");
}

export function positionDates(
  position: {
    startedAt?: { month?: string; year?: string };
    endedAt?: { month?: string; year?: string };
    isCurrentPosition?: boolean;
  },
): string {
  return dateRange(
    [position.startedAt?.month, position.startedAt?.year].filter(Boolean).join(" "),
    position.isCurrentPosition
      ? "Present"
      : [position.endedAt?.month, position.endedAt?.year].filter(Boolean).join(" "),
  );
}

export function servicePrice(
  service: {
    feeType: string;
    fixedCost?: { currency: string; cost: string; durationType: string };
  },
): string {
  return formatServicePrice(service);
}

export function sparkModel(data: PublicPortfolioResponse) {
  const profile = data.profile;
  const description =
    plain(profile?.description).toLowerCase() === "this is your headline. introduce yourself 😍"
      ? ""
      : profile?.description || "";
  const about = plain(profile?.about).toLowerCase() ===
      "describe yourself, share your experience, and highlight what you do"
    ? ""
    : profile?.about || "";
  const collections = (data.portfolio?.collections || []).filter((collection) => collection.isPublished !== false).map((collection) => ({
    ...collection,
    cards: collection.cards || [],
  })).filter((collection) => collection.cards.length > 0);
  const social = (profile?.social || []).flatMap((item) => {
    const url = externalUrl(item.link);
    if (!url) return [];
    const host = new URL(url).hostname.replace(/^www\./, "");
    return [{ label: item.platform?.trim() ? socialPlatformLabel(item.platform) : host, url }];
  });
  const skills = [...new Set((profile?.skills || []).map(plain).filter(Boolean))];
  const positions = (profile?.positions || []).filter((item) =>
    plain(item.title) || plain(item.company) || plain(item.description)
  );
  const education = (profile?.educationRecords || []).filter((item) =>
    plain(item.title) || plain(item.description)
  );
  const services = (profile?.services || []).filter((item) =>
    plain(item.name) || plain(item.description) || plain(item.deliverables)
  );
  return {
    name: profile?.name?.trim() || profile?.userName || "Portfolio",
    username: profile?.userName || "",
    description,
    about,
    image: profile?.image?.trim() || "",
    location: plain(profile?.location),
    social,
    skills,
    featuredSkills: skills.slice(0, 8),
    positions,
    education,
    services,
    collections,
    hasContent: Boolean(
      plain(profile?.name) || plain(description) || plain(about) || plain(profile?.location) ||
        profile?.image?.trim() || social.length ||
        skills.length || positions.length || education.length || services.length ||
        collections.length,
    ),
  };
}
