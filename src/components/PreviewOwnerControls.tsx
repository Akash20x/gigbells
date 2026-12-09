import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logOut } from "../redux/userSlice";
import { resetPortfolio } from "../redux/portfolioSlice";
import type { AppDispatch } from "../redux/store";
import type { User } from "../misc/types";

type PreviewOwnerControlsProps = {
  variant: "midnight" | "studio" | "spark" | "notebook";
};

export default function PreviewOwnerControls({ variant }: PreviewOwnerControlsProps) {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const token = useSelector((state: { user: User }) => state.user.token);

  if (!token) return null;

  const signOut = () => {
    dispatch(logOut());
    dispatch(resetPortfolio());
    navigate("/sign-in");
  };

  return (
    <div className={`preview-owner-controls preview-owner-controls--${variant}`}>
      <div className="preview-owner-controls__desktop" aria-label="Portfolio owner actions">
        <Link to="/dashboard">My Profile</Link>
        <button type="button" onClick={signOut}>Sign out</button>
      </div>
      <details className="preview-owner-controls__mobile">
        <summary aria-label="Open owner actions">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path d="M5 7h14M5 12h14M5 17h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </summary>
        <div>
          <Link to="/dashboard">My Profile</Link>
          <button type="button" onClick={signOut}>Sign out</button>
        </div>
      </details>
    </div>
  );
}
