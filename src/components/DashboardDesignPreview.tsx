import { Suspense } from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import Loading from "./Loading";
import type { RootState } from "../redux/store";
import { getPortfolioDesign, portfolioDesigns } from "../portfolioDesigns/designRegistry";
import type { PortfolioDesign } from "../portfolioDesigns/designRegistry";
import type { PublicPortfolioResponse } from "../portfolioDesigns/portfolioDesignTypes";

function isPortfolioDesign(value: unknown): value is PortfolioDesign {
  return typeof value === "string" && portfolioDesigns.some((design) => design.id === value);
}

export default function DashboardDesignPreview() {
  const { username = "" } = useParams();
  const location = useLocation();
  const user = useSelector((state: RootState) => state.user);
  const collections = useSelector((state: RootState) => state.portfolio.collections);

  if (username !== user.profile.userName) return <Navigate replace to="/dashboard" />;

  const previewDesign = new URLSearchParams(location.search).get("design");
  if (!isPortfolioDesign(previewDesign)) return <Navigate replace to="/dashboard" />;

  const selectedDesign = previewDesign;
  const { Layout } = getPortfolioDesign(selectedDesign);
  const data: PublicPortfolioResponse = {
    profile: {
      ...user.profile,
      image: user.profileImage,
      about: user.about,
      positions: user.positions,
      educationRecords: user.educationItems,
      services: user.services,
    },
    portfolio: { collections },
    // The dashboard load returns the owner's verified response-email settings,
    // while `contactAvailable` is only populated by the public contact route.
    // Derive it here so every private design preview can render its form.
    contactAvailable: Boolean(
      user.profile.responseEmail && user.profile.responseEmailVerified,
    ),
  };

  return (
    <Suspense fallback={<Loading />}>
      <Layout data={data} />
    </Suspense>
  );
}
