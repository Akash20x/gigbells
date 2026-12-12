import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux";
import Header from "./Header";
import ProtectedRoute from "./ProtectedRoute";
import Loading from "./Loading";
import InitialLoadError from "./InitialLoadError";
import { fetchUserPortfolio } from "../services/profileServices";
import type { AppDispatch } from "../redux/store";
import type { User } from "../misc/types";


const MainContainer = () => {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const { token, profile, ownerUserName, loading, error } = useSelector((state: { user: User }) => state.user);
  const hasProfile = Boolean(profile.userName);
  const shouldRefreshOwnerProfile = location.pathname.startsWith("/dashboard")
    && Boolean(ownerUserName)
    && profile.userName !== ownerUserName;

  useEffect(() => {
    if (token && (!hasProfile || shouldRefreshOwnerProfile) && !loading && !error) {
      dispatch(fetchUserPortfolio());
    }
  }, [dispatch, error, hasProfile, loading, shouldRefreshOwnerProfile, token]);

  const retry = () => dispatch(fetchUserPortfolio());
  
  return (
    <ProtectedRoute>
      {error && !hasProfile ? <InitialLoadError message={error} onRetry={retry} /> : loading || !hasProfile ? <Loading /> : <>
      {!location.pathname.startsWith("/dashboard/") || !location.pathname.endsWith("/preview") ? <Header /> : null}
      <Outlet /> 
      </>}
    </ProtectedRoute>
  )
}

export default MainContainer
