import { useEffect } from "react";
import { Outlet } from "react-router-dom"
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
  const { token, profile, loading, error } = useSelector((state: { user: User }) => state.user);
  const hasProfile = Boolean(profile.userName);

  useEffect(() => {
    if (token && !hasProfile && !loading && !error) {
      dispatch(fetchUserPortfolio());
    }
  }, [dispatch, error, hasProfile, loading, token]);

  const retry = () => dispatch(fetchUserPortfolio());
  
  return (
    <ProtectedRoute>
      {error && !hasProfile ? <InitialLoadError message={error} onRetry={retry} /> : loading || !hasProfile ? <Loading /> : <>
      <Header /> 
      <Outlet /> 
      </>}
    </ProtectedRoute>
  )
}

export default MainContainer
