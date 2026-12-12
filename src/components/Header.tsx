import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logOut } from "../redux/userSlice";
import { User } from "../misc/types";
import { AppDispatch } from "../redux/store";
import { resetPortfolio } from "../redux/portfolioSlice";

const Header = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();
    const dispatch = useDispatch<AppDispatch>();
    const state = useSelector((state: { user: User }) => state.user);
    const { token, error, ownerUserName } = state;
    const navigate = useNavigate();
    const signedInUserName = ownerUserName;

    const handleLogout = () => {
        dispatch(logOut());
        dispatch(resetPortfolio()) 
        navigate('/sign-in');
    };

    useEffect(() => {
      if (error === "Token Expired" || error === "Invalid token") {
          dispatch(logOut());
      }
    }, [error, dispatch]);

    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const handleScroll = () => {
            setIsVisible(window.scrollY === 0); 
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const validPaths = [
        `/${signedInUserName}`,
        `/${signedInUserName}/about`,
        `/${signedInUserName}/services`,
        `/${signedInUserName}/contact`
    ];
    const isPublicPortfolio = validPaths.includes(location.pathname);
    const isAnyPublicPortfolio = !location.pathname.startsWith("/dashboard")
        && /^\/[^/]+(?:\/(?:about|services|contact))?$/.test(location.pathname);
    const showOwnerControls = !isAnyPublicPortfolio || isPublicPortfolio;
    const isContactPage = location.pathname.endsWith("/contact");
    const isDashboardContactPage = location.pathname === "/dashboard/contact";
    const contactPath = isPublicPortfolio
        ? `/${encodeURIComponent(signedInUserName || "")}/contact`
        : "/dashboard/contact";
    

    return (
        <>
            {token && (
                <div className="w-full md:pb-0 pb-8 z-0">
                    <header className="relative inset-x-0 top-0">
                        <div className="relative flex md:hidden py-4 w-full"></div>
                        <nav className={`fixed md:relative w-full top-0 flex items-center ${isContactPage ? "justify-end" : "justify-between"} py-6 px-6 max-w-5xl mx-auto md:justify-end`}>
                            {!isContactPage && isVisible && (
                                <Link
                                    to={contactPath}
                                    className="get-in rounded-full px-4 py-1.5 text-[15px] font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700 md:hidden"
                                >
                                    Get in touch
                                </Link>
                            )}
                            {showOwnerControls && <div className="hidden md:flex md:flex-1 md:gap-x-8 md:justify-end">
                                {isDashboardContactPage && (
                                    <Link to="/dashboard" className="text-sm font-semibold leading-6 text-gray-900">
                                        Dashboard
                                    </Link>
                                )}
                                {isPublicPortfolio ? (
                                    <Link to="/dashboard" className="text-sm font-semibold leading-6 text-gray-900">
                                        My Profile
                                    </Link>
                                ) : (
                                    <a href={`/${signedInUserName}`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold leading-6 text-gray-900">
                                        Preview Profile
                                    </a>
                                )}
                                <span
                                    className="text-sm font-semibold leading-6 text-gray-900 cursor-pointer"
                                    onClick={handleLogout}
                                >
                                    Sign out
                                </span>
                            </div>}
                            {showOwnerControls && <button onClick={() => setMenuOpen(true)} className={`p-2 md:hidden text-gray-700 ${isVisible ? "opacity-100" : "opacity-0"}`}>
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.5"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"></path>
                                </svg>
                            </button>}
                        </nav>
                        {showOwnerControls && <div className={`lg:hidden ${menuOpen ? '' : 'hidden'}`}>
                            <div className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
                                <div className="flex items-center justify-end">
                                    <button onClick={() => setMenuOpen(false)} className="-m-2.5 rounded-md p-2.5 text-gray-700">
                                        <svg
                                            className="h-6 w-6"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="1.5"
                                            stroke="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path>
                                        </svg>
                                    </button>
                                </div>
                                <div className="mt-6 flow-root">
                                    <div className="-my-6 divide-y divide-gray-500/10">
                                        <div className="space-y-2 py-6"></div>
                                        <div className="py-6">
                                            {isDashboardContactPage && (
                                                <Link
                                                    to="/dashboard"
                                                    onClick={() => setMenuOpen(false)}
                                                    className="-mx-3 block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                                                >
                                                    Dashboard
                                                </Link>
                                            )}
                                            {validPaths.includes(location.pathname) ? (
                                                <Link
                                                    to="/dashboard"
                                                    className="-mx-3 block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                                                >
                                                    My Profile
                                                </Link>
                                            ) : (
                                                <a
                                                    href={`/${signedInUserName}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="-mx-3 block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                                                >
                                                    Preview Profile
                                                </a>
                                            )}
                                            <span
                                                className="-mx-3 block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                                                onClick={handleLogout}
                                            >
                                                Sign out
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>}
                    </header>
                </div>
            )}
            {!token && !location.pathname.startsWith("/dashboard") && (
                <div className="hidden h-[72px] md:block" aria-hidden="true" />
            )}
        </>
    );
};

export default Header;
