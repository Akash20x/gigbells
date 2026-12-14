import { FiEyeOff, FiFileText, FiImage, FiLayers, FiMessageCircle, FiMove } from "react-icons/fi";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import type { User } from "../../misc/types";
import LandingFeatureIllustration from "./LandingFeatureIllustration";
import "./LandingPage.css";

const features = [
  { id: "projects", name: "Projects", description: "Show the finished work, then open each project for the images, context, skills, and links behind it." },
  { id: "profile", name: "About & skills", description: "Introduce the person behind the work. Add a short bio and the skills you want visitors to notice." },
  { id: "experience", name: "Experience", description: "Bring your roles and education into the same place as your projects, so visitors can see your background." },
  { id: "services", name: "Services", description: "Describe what you offer, what is included, and how you price it. Give visitors a clear place to start." },
  { id: "contact", name: "Inquiries", description: "Let visitors ask about your work or a service. Verify your response email to receive their messages." },
  { id: "designs", name: "Portfolio designs", description: "Choose a presentation that suits your work. Switch designs later without rebuilding your content." },
] as const;

const faqs = [
  {
    question: "What can I add to my Gigbells profile?",
    answer: "Add your projects, professional experience, and services in one place. Your username creates a shareable profile link for visitors to explore.",
  },
  {
    question: "Do I need coding skills to use Gigbells?",
    answer: "No. You can create and update your profile from your dashboard without writing code. Focus on your work while Gigbells handles the portfolio layout.",
  },
  {
    question: "Can I change my portfolio design later?",
    answer: "Build and edit your portfolio in the default Classic design. When you are ready to explore a different look, choose another design, preview it privately, and publish it when you want to make the change live.",
  },
  {
    question: "Can I organize my work into sections?",
    answer: "Yes. Group projects into sections, called collections in your dashboard, and add multiple project cards to each. You can also reorder sections to shape how visitors explore your work.",
  },
  {
    question: "Can I hide part of my portfolio while I update it?",
    answer: "Yes. Hide an entire portfolio section from public view without deleting it. Publish the section again whenever it is ready to share.",
  },
  {
    question: "How do inquiries reach me?",
    answer: "Visitors can use the Contact page/section on your public portfolio to send you an inquiry. To set it up, verify your email address on the Contact page in your dashboard, then send a test inquiry to confirm everything is working.",
  },
] as const;

export default function LandingPage() {
  const token = useSelector((state: { user: User }) => state.user.token);

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-header-inner">
          <a className="landing-logo" href="/" aria-label="Gigbells home">gigbells<span>.</span></a>
          <Link className="landing-signin" to={token ? "/dashboard" : "/sign-in"}>{token ? "Dashboard" : "Sign in"}</Link>
        </div>
      </header>

      <main>
      <section className="landing-hero">
        <p className="landing-kicker"><span aria-hidden="true" />A portfolio for the work you do</p>
        <h1>Build a portfolio <br />ready to share.</h1>
        <p className="landing-description">Bring your projects, experience, and services together. Show what you made and give people a way to reach you, all in one link.</p>
        {token ? (
          <Link className="landing-create" to="/dashboard">Open dashboard <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg></Link>
        ) : (
          <form className="landing-claim" action="/signup" method="get">
            <label htmlFor="landing-username">Claim your portfolio link</label>
            <div className="landing-claim-field">
              <span aria-hidden="true">gigbells/</span>
              <input id="landing-username" name="username" type="text" placeholder="yourname" autoComplete="username" autoCapitalize="none" spellCheck={false} />
              <button className="landing-create" type="submit"><span className="landing-create-desktop">Create your portfolio</span><span className="landing-create-mobile">Claim</span><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg></button>
            </div>
          </form>
        )}
        <p className="landing-footnote">Your work, your story, and a way to connect.</p>
      </section>
      <section className="landing-features" id="features" aria-labelledby="landing-features-title">
        <div className="landing-features-inner">
          <div className="landing-features-copy">
            <p className="landing-features-label">Bring it together</p>
            <h2 id="landing-features-title">More than a project gallery.</h2>
            <p className="landing-features-intro">Give visitors the context behind your work and a clear way to take the next step.</p>
            <div className="landing-feature-options" aria-label="Portfolio features">
              {features.map(feature => <article className="landing-feature-option" key={feature.id}><LandingFeatureIllustration type={feature.id} /><h3>{feature.name}</h3><p>{feature.description}</p></article>)}
            </div>
          </div>
        </div>
      </section>
      <section className="landing-workflow" id="details" aria-labelledby="landing-workflow-title">
        <div className="landing-workflow-inner">
          <div className="landing-workflow-copy">
            <p className="landing-features-label">Your work, with context</p>
            <h2 id="landing-workflow-title">A portfolio that shows what you actually did.</h2>
            <p>Open a project to show more images, describe your contribution, and add links to the work. List your services and let visitors ask about one directly.</p>
            <div className="landing-workflow-tags" aria-label="Portfolio features">
              <span><FiFileText aria-hidden="true" />Project subpages</span>
              <span><FiImage aria-hidden="true" />GIF cards</span>
              <span><FiMove aria-hidden="true" />Reorder sections</span>
              <span><FiEyeOff aria-hidden="true" />Hide sections</span>
              <span><FiLayers aria-hidden="true" />Switch designs</span>
              <span><FiMessageCircle aria-hidden="true" />Service inquiries</span>
            </div>
          </div>
          <div className="landing-workflow-art" aria-label="Illustration of a Gigbells portfolio with project, service, and inquiry details" role="img">
            <div className="landing-workflow-sheet">
              <div className="landing-workflow-sheet-top"><span className="landing-workflow-avatar">DM</span><div><strong>Daniel Mehta</strong><small>Marketing strategist</small></div></div>
              <div className="landing-workflow-sheet-image"><img src="/marketing-campaign-sample.webp" alt="" width="960" height="640" loading="lazy" /></div>
              <div className="landing-workflow-sheet-caption"><small>Selected work</small><strong>Speaker launch</strong><span>Strategy, messaging, and launch planning</span></div>
              <div className="landing-workflow-sheet-footer"><span>Projects</span><span>Services</span><span>Contact</span></div>
            </div>
            <div className="landing-workflow-float landing-workflow-float-project"><small>PROJECT</small><strong>Show your contribution</strong><span>Strategy &amp; messaging</span></div>
            <div className="landing-workflow-float landing-workflow-float-service"><small>SERVICE</small><strong>Campaign strategy</strong><span>Scope and pricing on request</span></div>
            <div className="landing-workflow-float landing-workflow-float-inquiry"><span className="landing-workflow-mail" aria-hidden="true">↗</span><div><small>INQUIRIES</small><strong>Start a conversation</strong></div></div>
          </div>
        </div>
      </section>
      <section className="landing-faq" id="faq" aria-labelledby="landing-faq-title">
        <div className="landing-faq-inner">
          <p className="landing-features-label">FAQ</p>
          <h2 id="landing-faq-title">Questions, straight answers.</h2>
          <div className="landing-faq-list">
            {faqs.map((faq, index) => <details key={faq.question} open={index === 0}>
              <summary>{faq.question}<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></summary>
              <p>{faq.answer}</p>
            </details>)}
          </div>
        </div>
      </section>
      </main>
      <footer className="landing-footer">
        <small>© {new Date().getFullYear()} Gigbells</small>
      </footer>
    </div>
  );
}
