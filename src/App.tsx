import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import MainContainer from "./components/MainContainer";
import Loading from "./components/Loading";

const SignIn = lazy(() => import("./components/auth/SignIn"));
const LandingPage = lazy(() => import("./components/landing/LandingPage"));
const SignUp = lazy(() => import("./components/auth/SignUp"));
const Dashboard = lazy(() => import("./components/Dashboard"));
const Preview = lazy(() => import("./components/preview/Preview"));
const Portfolio = lazy(() => import("./components/preview/Portfolio"));
const About = lazy(() => import("./components/preview/About"));
const Services = lazy(() => import("./components/preview/Services"));
const Contact = lazy(() => import("./components/preview/Contact"));
const ProfileContact = lazy(() => import("./components/ProfileContact"));
const ProfilePortfolio = lazy(() => import("./components/portfolio/ProfilePortfolio"));
const ProfileAbout = lazy(() => import("./components/ProfileAbout"));
const ProfileServices = lazy(() => import("./components/services/ProfileServices"));
const DashboardDesignPreview = lazy(() => import("./components/DashboardDesignPreview"));

function App() {
  return (
    <div className='app-container'>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "transparent",
            boxShadow: "none",
          },
        }}
      />
      <Router>
        <Suspense fallback={<Loading />}>
        <Routes>
          <Route path='/' element={<LandingPage />} />
          <Route element={<MainContainer />}>
       
            <Route path='/dashboard' element={<Dashboard />}>
              <Route index element={<ProfilePortfolio />} />
              <Route path='about' element={<ProfileAbout />} />
              <Route path='services' element={<ProfileServices />} />
            </Route>

            <Route path="/dashboard/contact" element={<ProfileContact />}/>
            <Route path="/dashboard/:username/preview" element={<DashboardDesignPreview />}/>
 
          </Route>

          <Route path='/sign-in' element={<SignIn />} />
          <Route path='/signup' element={<SignUp />} />       

          <Route path='/:username' element={<Preview />}>
              <Route index element={<Portfolio />} />
              <Route path='about' element={<About />} />
              <Route path='services' element={<Services />} /> 
              <Route path='contact' element={<Contact />} />
          </Route>


        </Routes>
        </Suspense>
      </Router>
    </div>
  );
}

export default App;
