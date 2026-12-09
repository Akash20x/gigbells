import { useEffect, useRef, useState } from "react";
import ReactQuill from "react-quill-new";
import type { Card } from "../../../misc/types";
import { hasCardMediaForStyle } from "../../../misc";
import type { PortfolioLayoutProps } from "../../portfolioDesignTypes";
import {
  cardTitle,
  dateRange,
  externalUrl,
  hasCardDetail,
  notebookModel,
  plain,
  positionDates,
  servicePrice,
} from "./notebookPortfolioMapper";
import NotebookProjectDialog from "./notebookProjectDialog";
import NotebookContactMessageForm from "./notebookContactMessageForm";
import PreviewOwnerControls from "../../../components/PreviewOwnerControls";
import "./notebookStyles.css";

const Rich = ({ value }: { value: string }) => (
  <ReactQuill value={value} readOnly theme="bubble" />
);

export default function NotebookLayout({ data }: PortfolioLayoutProps) {
  const model = notebookModel(data);
  const [selected, setSelected] = useState<Card | null>(null);
  const [activeSection, setActiveSection] = useState("hello");
  const rootRef = useRef<HTMLElement>(null);
  const [workTab, setWorkTab] = useState<
    "projects" | "experience" | "education"
  >(
    model.collections.length
      ? "projects"
      : model.positions.length
        ? "experience"
        : "education",
  );
  const contactAvailable = Boolean(data.contactAvailable);
  const hasContact = contactAvailable || model.social.length > 0;
  const hasVisibleContent = model.hasContent || hasContact;
  const hasSparseHero = !plain(model.description) && model.skills.length === 0;
  const tabs = [
    { id: "projects", label: "Projects", count: model.collections.length },
    { id: "experience", label: "Experience", count: model.positions.length },
    { id: "education", label: "Education", count: model.education.length },
  ] as const;
  const nav = [
    {
      id: "about",
      label: "about",
      show: Boolean(plain(model.about) || model.skills.length),
    },
    { id: "portfolio", label: "work", show: model.hasWork },
    { id: "services", label: "services", show: model.services.length > 0 },
    { id: "contact", label: "contact", show: hasContact },
  ].filter((item) => item.show);
  const navIds = nav.map((item) => item.id).join(",");

  useEffect(() => {
    const root = rootRef.current;
    if (
      !root ||
      !window.IntersectionObserver ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const sections = root.querySelectorAll<HTMLElement>(
      "[data-notebook-reveal]",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -20px 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    root.classList.add("notebook-motion-ready");
    return () => {
      observer.disconnect();
      root.classList.remove("notebook-motion-ready");
    };
  }, [data, hasContact]);

  useEffect(() => {
    if (hasContact && window.location.hash === "#contact") {
      document.getElementById("contact")?.scrollIntoView();
    }
  }, [hasContact]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.IntersectionObserver) return;

    const sections = ["hello", ...(navIds ? navIds.split(",") : [])]
      .map((id) => root.querySelector<HTMLElement>(`#${id}`))
      .filter((section): section is HTMLElement => Boolean(section));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-12% 0px -72% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [navIds]);

  return (
    <main className="notebook" id="top" ref={rootRef}>
      <aside className="notebook-sidebar">
        <a
          className="notebook-sidebar__name"
          href="#hello"
          aria-current={activeSection === "hello" ? "location" : undefined}
          onClick={() => setActiveSection("hello")}
        >
          {model.name}
        </a>
        <nav aria-label="Portfolio sections">
          {nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={activeSection === item.id ? "location" : undefined}
              onClick={() => setActiveSection(item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </aside>
      <div className="notebook-main">
        <div className="notebook-topline">
          <div className="notebook-topline__social">
            {model.social.slice(0, 4).map((item, index) => (
              <a
                key={`${item.label}-${index}`}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.label}
              </a>
            ))}
          </div>
          <PreviewOwnerControls variant="notebook" />
        </div>
        {!hasVisibleContent ? (
          <div className="notebook-empty">
            <h1>No portfolio content yet</h1>
            <p>Check back when this profile is updated.</p>
          </div>
        ) : (
          <>
            <section
              className={`notebook-hello${hasSparseHero ? " notebook-hello--compact" : ""}`}
              id="hello"
            >
              <div className="notebook-hello__title">
                {model.location && (
                  <span className="notebook-hello__location">
                    Based in {model.location}
                  </span>
                )}
                <h1>
                  {model.name}
                  <span aria-hidden="true">✳</span>
                </h1>
              </div>
              {plain(model.description) && (
                <p className="notebook-hello__lead">
                  {plain(model.description)}
                </p>
              )}
              {model.skills.length > 0 && (
                <div className="notebook-hello__skills">
                  <strong>things I work with</strong>
                  <ul>
                    {model.skills.slice(0, 6).map((skill, index) => (
                      <li key={`${skill}-${index}`}>✳ {skill}</li>
                    ))}
                  </ul>
                </div>
              )}
              {hasContact && (
                <p className="notebook-hello__links">
                  want to get in touch?{" "}
                  {model.social.map((item, index) => (
                    <span key={`${item.label}-${index}`}>
                      {index > 0 && ", "}
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.label}
                      </a>
                    </span>
                  ))}
                  {model.social.length > 0 && contactAvailable && " or "}
                  {contactAvailable && <a href="#contact">send a note</a>}
                </p>
              )}
            </section>

            {(plain(model.about) || model.skills.length > 0) && (
              <section
                className="notebook-section"
                id="about"
                data-notebook-reveal
              >
                <header>
                  <h2>about</h2>
                  <p>a little more about me & what I do</p>
                </header>
                {plain(model.about) && (
                  <div className="notebook-about">
                    <Rich value={model.about} />
                  </div>
                )}
                {model.skills.length > 0 && (
                  <div className="notebook-about__skills">
                    <h3>skills & tools</h3>
                    <div>
                      {model.skills.map((skill, index) => (
                        <span key={`${skill}-${index}`}>{skill}</span>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {model.hasWork && (
              <section
                className="notebook-section"
                id="portfolio"
                data-notebook-reveal
              >
                <header>
                  <h2>work</h2>
                  <p>projects and places I’ve worked</p>
                </header>
                <div className="notebook-tabs" aria-label="Work categories">
                  {tabs
                    .filter((tab) => tab.count)
                    .map((tab) => (
                      <button
                        type="button"
                        aria-pressed={workTab === tab.id}
                        key={tab.id}
                        onClick={() => setWorkTab(tab.id)}
                      >
                        {tab.label.toLowerCase()}
                      </button>
                    ))}
                </div>
                {workTab === "projects" && (
                  <div
                    className="notebook-projects"
                    role="tabpanel"
                    key="projects"
                  >
                    {model.collections.map((collection, collectionIndex) => (
                      <div key={collection._id || collectionIndex}>
                        <h3>{collection.name}</h3>
                        {collection.cards.map((card, cardIndex) => {
                          const title =
                            cardTitle(card) || collection.name || "Project";
                          const detail = hasCardDetail(card);
                          const url = externalUrl(card.url);
                          const content = (
                            <>
                              {hasCardMediaForStyle(
                                card.image,
                                card.mediaKind,
                                card.style,
                              ) && (
                                <img
                                  src={card.image}
                                  alt={title}
                                  loading="lazy"
                                />
                              )}
                              <div>
                                <h4>{title}</h4>
                                {plain(card.subPage?.description) && (
                                  <p>
                                    {plain(card.subPage.description).slice(
                                      0,
                                      160,
                                    )}
                                  </p>
                                )}
                                {(detail || url) && (
                                  <span
                                    className="notebook-project__hint"
                                    aria-hidden="true"
                                  >
                                    {detail ? "open details" : "open link"} ↗
                                  </span>
                                )}
                              </div>
                            </>
                          );
                          const key = card._id || cardIndex;
                          return (
                            <article className="notebook-project" key={key}>
                              {content}
                              {detail ? (
                                <button
                                  className="notebook-project__hit-area"
                                  type="button"
                                  onClick={() => setSelected(card)}
                                  aria-label={`View details for ${title}`}
                                />
                              ) : url ? (
                                <a
                                  className="notebook-project__hit-area"
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Visit ${title} (opens in a new tab)`}
                                />
                              ) : null}
                            </article>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
                {workTab === "experience" && (
                  <div
                    className="notebook-timeline"
                    role="tabpanel"
                    key="experience"
                  >
                    {model.positions.map((item, index) => (
                      <article key={item._id || index}>
                        <small>{positionDates(item)}</small>
                        <h3>
                          {[item.title, item.company]
                            .filter(Boolean)
                            .join(" at ")}
                        </h3>
                        {item.location && <p>{item.location}</p>}
                        {plain(item.description) && (
                          <Rich value={item.description} />
                        )}
                      </article>
                    ))}
                  </div>
                )}
                {workTab === "education" && (
                  <div
                    className="notebook-timeline"
                    role="tabpanel"
                    key="education"
                  >
                    {model.education.map((item, index) => (
                      <article key={item._id || index}>
                        <small>
                          {dateRange(item.startedAtYear, item.endedAtYear)}
                        </small>
                        <h3>{item.title}</h3>
                        {item.location && <p>{item.location}</p>}
                        {plain(item.description) && (
                          <Rich value={item.description} />
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {model.services.length > 0 && (
              <section
                className="notebook-section"
                id="services"
                data-notebook-reveal
              >
                <header>
                  <h2>services</h2>
                  <p>ways we can work together</p>
                </header>
                <div className="notebook-services">
                  {model.services.map((service, index) => (
                    <article key={service._id || index}>
                      <div>
                        <h3>{service.name || "Service"}</h3>
                        <strong>{servicePrice(service)}</strong>
                      </div>
                      {plain(service.description) && (
                        <Rich value={service.description} />
                      )}
                      {plain(service.deliverables) && (
                        <div className="notebook-services__deliverables">
                          <h4>deliverables</h4>
                          <Rich value={service.deliverables} />
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {hasContact && (
              <section
                className={`notebook-section notebook-contact${contactAvailable ? " notebook-contact--with-form" : ""}`}
                id="contact"
                data-notebook-reveal
              >
                <div className="notebook-contact__intro">
                  <header>
                    <h2>contact</h2>
                    <p>say hello or share an idea</p>
                  </header>
                  {model.social.length > 0 && (
                    <p className="notebook-contact__links">
                      find me on{" "}
                      {model.social.map((item, index) => (
                        <span key={`${item.label}-${index}`}>
                          {index > 0 && ", "}
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {item.label}
                          </a>
                        </span>
                      ))}
                    </p>
                  )}
                </div>
                {contactAvailable && (
                  <NotebookContactMessageForm
                    username={model.username}
                    services={model.services}
                  />
                )}
              </section>
            )}
          </>
        )}
        <footer className="notebook-footer">
          <span>{model.username ? `@${model.username}` : model.name}</span>
          <a href="#top">back to top ↑</a>
        </footer>
      </div>
      {selected && (
        <NotebookProjectDialog
          card={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  );
}
