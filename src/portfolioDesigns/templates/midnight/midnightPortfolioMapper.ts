import type { Card, Education, Position, Service } from "../../../misc/types";
import type { PortfolioCollection, PublicPortfolioResponse } from "../../portfolioDesignTypes";
import { formatServicePrice as formatPrice } from "../../../misc/servicePricing";

export interface TestDesignModel {
  name: string;
  userName: string;
  description: string;
  location: string;
  social: { platform: string; link: string }[];
  skills: string[];
  about: string;
  positions: Position[];
  education: Education[];
  services: Service[];
  collections: PortfolioCollection[];
  hasContent: boolean;
}

export const plainText = (value?: string | null) =>
  (value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

export const hasText = (value?: string | null) => Boolean(plainText(value));

export const getExternalUrl = (value?: string | null) => {
  const url = value?.trim();

  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  if (/^[\w-]+(?:\.[\w-]+)+(?:[/:?#].*)?$/i.test(url)) return `https://${url}`;

  return null;
};

export const hasCardDetail = (card: Card) =>
  Boolean(
    card.isSubPage &&
      (hasText(card.subPage?.description) ||
        hasText(card.subPage?.functionality) ||
        card.subPage?.tags?.some(hasText) ||
        card.subPage?.images?.some((image) => image.url) ||
        getExternalUrl(card.subPage?.link?.code) ||
        getExternalUrl(card.subPage?.link?.live)),
  );

export const formatPositionDates = (position: Position) => {
  const start = [position.startedAt?.month, position.startedAt?.year].filter(Boolean).join(" ");
  const end = position.isCurrentPosition
    ? "Present"
    : [position.endedAt?.month, position.endedAt?.year].filter(Boolean).join(" ");

  return [start, end].filter(Boolean).join(" – ");
};

export const formatEducationDates = (education: Education) =>
  [education.startedAtYear, education.endedAtYear].filter(Boolean).join(" – ");

export const formatServicePrice = (service: Service) => {
  return formatPrice(service);
};

export const createTestDesignModel = (response: PublicPortfolioResponse): TestDesignModel => {
  const profile = response.profile;
  const social = (Array.isArray(profile?.social) ? profile.social : [])
    .filter((item) => getExternalUrl(item.link))
    .map((item) => ({ platform: item.platform || "Website", link: getExternalUrl(item.link)! }));
  const collections = (Array.isArray(response.portfolio?.collections) ? response.portfolio.collections : [])
    .filter((collection) => collection.isPublished !== false)
    .map((collection) => ({
      ...collection,
      cards: collection.cards || [],
    }))
    .filter((collection) => collection.cards.length > 0);

  const model = {
    name: profile?.name?.trim() || "",
    userName: profile?.userName || "",
    description: profile?.description || "",
    location: profile?.location || "",
    social,
    skills: (Array.isArray(profile?.skills) ? profile.skills : []).filter(hasText),
    about: profile?.about || "",
    positions: (profile?.positions || []).filter((position) =>
      hasText(position.title) || hasText(position.company) || hasText(position.description),
    ),
    education: (profile?.educationRecords || []).filter((item) =>
      hasText(item.title) || hasText(item.description),
    ),
    services: (profile?.services || []).filter((service) =>
      hasText(service.name) || hasText(service.description) || hasText(service.deliverables) ||
      hasText(service.feeType),
    ),
    collections,
  };

  return {
    ...model,
    hasContent: Boolean(
      model.name || model.description || model.location ||
      model.social.length || model.skills.length || hasText(model.about) ||
      model.positions.length || model.education.length || model.services.length || model.collections.length,
    ),
  };
};
