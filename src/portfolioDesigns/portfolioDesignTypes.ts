import type { Card, Education, Position, ProfileData, Service } from "../misc/types";

export interface PortfolioCollection {
  _id?: string;
  name: string;
  cards: Card[];
  isPublished?: boolean;
}

export interface PublicPortfolioResponse {
  profile?: ProfileData & {
    image?: string;
    about?: string;
    positions?: Position[];
    educationRecords?: Education[];
    services?: Service[];
  };
  portfolio?: { collections?: PortfolioCollection[] };
  contactAvailable?: boolean;
}

export interface PortfolioLayoutProps {
  data: PublicPortfolioResponse;
}
