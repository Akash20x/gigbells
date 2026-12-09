import { Outlet, useLocation } from "react-router-dom";
import Header from "../../../components/Header";
import Intro from "../../../components/preview/Intro";

export default function ClassicLayout() {
  const { pathname } = useLocation();
  const isContact = pathname.split("/").filter(Boolean)[1] === "contact";

  return (
    <>
      <Header />
      {!isContact && <Intro />}
      <Outlet />
    </>
  );
}
