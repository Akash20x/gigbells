import { Suspense, useCallback, useEffect, useState } from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { fetchPortfolioPreview } from "../../services/profileServices";
import { AppDispatch } from "../../redux/store";
import { getPortfolioDesign } from "../../portfolioDesigns/designRegistry";
import type { PortfolioDesign } from "../../portfolioDesigns/designRegistry";
import type { PublicPortfolioResponse } from "../../portfolioDesigns/portfolioDesignTypes";
import Loading from "../Loading";
import InitialLoadError from "../InitialLoadError";
import apiClient from "../../services/apiClient";
import { backendApiUrl } from "../../config/environment";
import { portfolioDesignEndpoint, portfolioLoadingBackground, resolvePortfolioLoadingDesign } from '../../../config/publicPortfolioLoading';

function initialLoadingDesign(): PortfolioDesign {
  return resolvePortfolioLoadingDesign(document.documentElement.dataset.portfolioDesign);
}

function ScrollToSection({ section, locationKey }: { section: string; locationKey: string }) {
  useEffect(() => {
    if (section) document.getElementById(section)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [section, locationKey]);
  return null;
}

function PublicPortfolio({ username }: { username: string }) {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const [data, setData] = useState<PublicPortfolioResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const [loadingDesign, setLoadingDesign] = useState<PortfolioDesign>(initialLoadingDesign);
  const loadingBackground = portfolioLoadingBackground(loadingDesign);

  const loadPortfolio = useCallback(() => {
    setFailed(false);
    return dispatch(fetchPortfolioPreview(username));
  }, [dispatch, username]);

  useEffect(() => {
    let current = true;
    const endpoint = portfolioDesignEndpoint(backendApiUrl, username);
    const designRequest = endpoint ? apiClient.get<{ activeDesign?: PortfolioDesign }>(endpoint).then(({ data: response }) => {
      const activeDesign = response.activeDesign;
      const design = resolvePortfolioLoadingDesign(activeDesign);
      if (current) setLoadingDesign(design);
      return design;
    }).catch(() => undefined) : Promise.resolve(undefined);

    const request = loadPortfolio();
    Promise.all([request.unwrap(), designRequest]).then(([response, requestedDesign]) => {
      if (current) {
        const activeDesign = requestedDesign ?? response.profile?.activeDesign;
        setLoadingDesign(resolvePortfolioLoadingDesign(activeDesign));
        setData(response);
      }
    }).catch(() => {
      if (current) setFailed(true);
    });
    return () => {
      current = false;
      request.abort();
    };
  }, [loadPortfolio, username]);

  if (failed) return <InitialLoadError message="Portfolio unavailable." onRetry={() => { void loadPortfolio().unwrap().then(setData).catch(() => setFailed(true)); }} />;
  if (!data) return <Loading backgroundColor={loadingBackground} />;

  const { Layout, sectionNavigation } = getPortfolioDesign(data.profile?.activeDesign);
  const subpage = location.pathname.split("/").filter(Boolean)[1] ?? "";
  if ((data.profile?.activeDesign === "midnight" || data.profile?.activeDesign === "studio" || data.profile?.activeDesign === "spark" || data.profile?.activeDesign === "notebook") && subpage === "contact") {
    return <Navigate replace to={`/${encodeURIComponent(username)}#contact`} />;
  }
  const section = location.hash.slice(1) || (sectionNavigation?.aliases?.[subpage] ?? subpage);

  return (
    <Suspense fallback={<Loading backgroundColor={loadingBackground} />}>
      <Layout data={data} />
      {sectionNavigation && <ScrollToSection section={section} locationKey={location.key} />}
    </Suspense>
  );
}

export default function Preview() {
  const { username = "" } = useParams();
  return <PublicPortfolio key={username} username={username} />;
}
