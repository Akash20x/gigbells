import { lazy } from "react";
import type { ComponentType } from "react";
import type { PortfolioLayoutProps } from "./portfolioDesignTypes";

interface PortfolioDesignEntry {
  id: string;
  name: string;
  thumbnail: string;
  supportsCustomization: boolean;
  Layout: ComponentType<PortfolioLayoutProps>;
  sectionNavigation?: { aliases?: Readonly<Record<string, string>> };
}

const classic = {
  id: "classic",
  name: "Classic",
  thumbnail: "/designThumbnails/classicThumbnail.png",
  supportsCustomization: true,
  Layout: lazy(() => import("./templates/classic/classicLayout")),
} as const;

export const defaultPortfolioDesign = classic.id;

export const portfolioDesigns = [
  classic,
  {
    id: "midnight",
    name: "Midnight",
    thumbnail: "/designThumbnails/midnightThumbnail.png",
    supportsCustomization: false,
    Layout: lazy(() => import("./templates/midnight/midnightLayout")),
    sectionNavigation: {},
  },
  {
    id: "studio",
    name: "Studio",
    thumbnail: "/designThumbnails/studioThumbnail.png",
    supportsCustomization: false,
    Layout: lazy(() => import("./templates/studio/studioLayout")),
    sectionNavigation: { aliases: { about: "story" } },
  },
  {
    id: "spark",
    name: "Spark",
    thumbnail: "/designThumbnails/sparkThumbnail.png",
    supportsCustomization: false,
    Layout: lazy(() => import("./templates/spark/sparkLayout")),
    sectionNavigation: {},
  },
  {
    id: "notebook",
    name: "Notebook",
    thumbnail: "/designThumbnails/notebookThumbnail.png",
    supportsCustomization: false,
    Layout: lazy(() => import("./templates/notebook/notebookLayout")),
    sectionNavigation: { aliases: { work: "portfolio", experience: "portfolio", education: "portfolio" } },
  },
] as const satisfies readonly PortfolioDesignEntry[];

export type PortfolioDesign = (typeof portfolioDesigns)[number]["id"];

export function getPortfolioDesign(id: string | undefined): PortfolioDesignEntry {
  return portfolioDesigns.find((design) => design.id === id) ?? classic;
}
