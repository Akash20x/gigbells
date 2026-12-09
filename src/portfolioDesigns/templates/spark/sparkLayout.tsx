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
  plain,
  positionDates,
  servicePrice,
  sparkModel,
} from "./sparkPortfolioMapper";
import SparkProjectDialog from "./sparkProjectDialog";
import SparkContactMessageForm from "./sparkContactMessageForm";
import PreviewOwnerControls from "../../../components/PreviewOwnerControls";
import "./sparkStyles.css";

const Rich = ({ value }: { value: string }) => (
  <ReactQuill value={value} readOnly theme="bubble" />
);

export default function SparkLayout({ data }: PortfolioLayoutProps) {
  const model = sparkModel(data);
  const [selected, setSelected] = useState<Card | null>(null);
  const [failedHeroImage, setFailedHeroImage] = useState("");
  const [portraitSrc, setPortraitSrc] = useState("");
  const [failedProjectImages, setFailedProjectImages] = useState<string[]>([]);
  const rootRef = useRef<HTMLElement>(null);
  const description = plain(model.description);
  const checklistSkills = model.skills.slice(0, 5);
  const extraSkills = model.skills.length - checklistSkills.length;
  const nameParts = model.name.trim().split(/\s+/);
  const initialParts =
    nameParts.length > 1
      ? [nameParts[0], nameParts[nameParts.length - 1]]
      : nameParts;
  const initials = initialParts
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase();
  const photoNote = model.location || model.skills[0];
  const about = plain(model.about);
  const hasPortfolio = model.collections.length > 0;
  const contactAvailable = Boolean(data.contactAvailable);
  const hasContact = contactAvailable || model.social.length > 0;
  useEffect(() => {
    if (hasContact && window.location.hash === "#contact") {
      document.getElementById("contact")?.scrollIntoView();
    }
  }, [hasContact]);
  const showHeroImage = Boolean(model.image && model.image !== failedHeroImage);
  const isPortrait = Boolean(model.image && portraitSrc === model.image);

  useEffect(() => {
    const root = rootRef.current;
    if (
      !root ||
      !window.IntersectionObserver ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const elements = root.querySelectorAll<HTMLElement>("[data-spark-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    root.classList.add("spark-motion-ready");
    return () => {
      observer.disconnect();
      root.classList.remove("spark-motion-ready");
    };
  }, [data]);

  return (
    <main className="spark" id="top" ref={rootRef}>
      <header className="spark-header">
        <a className="spark-brand" href="#top">
          {model.name}
          <span aria-hidden="true">✳</span>
        </a>
        {(hasPortfolio || about || hasContact) && (
          <nav aria-label="Portfolio sections">
            {hasPortfolio && <a href="#portfolio">Portfolio</a>}
            {about && <a href="#about">About</a>}
            {hasContact && (
              <a className="spark-header__contact" href="#contact">
                Let’s talk <span aria-hidden="true">↗</span>
              </a>
            )}
          </nav>
        )}
        <PreviewOwnerControls variant="spark" />
      </header>

      {!model.hasContent ? (
        <div className="spark-empty">
          <h1>No portfolio content yet</h1>
          <p>Check back when this profile is updated.</p>
        </div>
      ) : (
        <>
          <section className="spark-hero" aria-labelledby="spark-title">
            <div className="spark-hero__copy">
              <p className="spark-hero__greeting">Hi, I’m</p>
              <h1 id="spark-title">{model.name}</h1>
              {description && (
                <p className="spark-hero__description" id="spark-intro">
                  {description}
                </p>
              )}
              {(hasPortfolio || hasContact) && (
                <div className="spark-hero__actions">
                  {hasPortfolio && (
                    <a
                      className="spark-button spark-button--lime"
                      href="#portfolio"
                    >
                      View portfolio
                    </a>
                  )}
                  {hasContact && (
                    <a
                      className="spark-button spark-button--lilac"
                      href="#contact"
                    >
                      Get in touch
                    </a>
                  )}
                </div>
              )}
            </div>
            <div className="spark-hero__media">
              {checklistSkills.length > 0 && (
                <ul
                  className="spark-hero__checklist"
                  aria-label="Highlighted skills"
                >
                  {checklistSkills.map((skill) => (
                    <li key={skill}>
                      <span aria-hidden="true">☑</span>
                      {skill}
                    </li>
                  ))}
                  {extraSkills > 0 && (
                    <li>
                      <span aria-hidden="true">☑</span>
                      <a href="#skills">+{extraSkills} more</a>
                    </li>
                  )}
                </ul>
              )}
              <div
                className={`spark-hero__portrait-stack${
                  isPortrait || !showHeroImage
                    ? " spark-hero__portrait-stack--portrait"
                    : ""
                }`}
              >
                <div className="spark-hero__portrait">
                  {showHeroImage ? (
                    <img
                      src={model.image}
                      alt={`${model.name} profile image`}
                      onLoad={({ currentTarget }) => {
                        if (
                          currentTarget.naturalHeight >
                          currentTarget.naturalWidth
                        ) {
                          setPortraitSrc(model.image);
                        }
                      }}
                      onError={() => setFailedHeroImage(model.image)}
                    />
                  ) : (
                    <div className="spark-hero__initials" aria-hidden="true">
                      {initials}
                    </div>
                  )}
                </div>
                {photoNote && (
                  <span className="spark-hero__skill-note">{photoNote}</span>
                )}
              </div>
            </div>
          </section>

          {model.featuredSkills.length > 0 && (
            <div
              className="spark-ticker"
              aria-label={`Skills: ${model.featuredSkills.join(", ")}`}
            >
              <div className="spark-ticker__track" aria-hidden="true">
                {[0, 1].map((copy) => (
                  <span key={copy}>
                    {model.featuredSkills.map((skill, index) => (
                      <span key={`${skill}-${index}`}>
                        {skill} <b>✳</b>
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            </div>
          )}

          {about && (
            <section className="spark-section spark-about" id="about">
              <div className="spark-section__head" data-spark-reveal>
                <span className="spark-section__badge">About me</span>
                <h2>The person behind the work.</h2>
              </div>
              <div className="spark-about__content" data-spark-reveal>
                <Rich value={model.about} />
              </div>
            </section>
          )}

          {model.skills.length > 0 && (
            <section className="spark-section" id="skills">
              <div className="spark-section__head" data-spark-reveal>
                <span className="spark-section__badge">Skills</span>
                <h2>Things I do well.</h2>
              </div>
              <div className="spark-skills">
                {model.skills.map((skill, index) => (
                  <div
                    className={`spark-skill spark-skill--${index % 4}`}
                    data-spark-reveal
                    key={`${skill}-${index}`}
                  >
                    <strong>{skill}</strong>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasPortfolio && (
            <section className="spark-section spark-work" id="portfolio">
              <div className="spark-section__head" data-spark-reveal>
                <h2 className="spark-section__badge">Portfolio</h2>
              </div>
              <div className="spark-collections">
                {model.collections.map((collection, collectionIndex) => (
                  <section
                    className="spark-collection"
                    key={collection._id || collectionIndex}
                  >
                    {plain(collection.name) && (
                      <h3 className="spark-collection__title">
                        {collection.name}
                      </h3>
                    )}
                    <div className="spark-projects">
                      {collection.cards.map((card, cardIndex) => {
                        const title = cardTitle(card);
                        const detail = hasCardDetail(card);
                        const url = externalUrl(card.url);
                        const gallery = detail
                          ? (card.subPage?.images ?? [])
                          : [];
                        const description = detail
                          ? plain(card.subPage?.description)
                          : "";
                        const image = [
                          hasCardMediaForStyle(
                            card.image,
                            card.mediaKind,
                            card.style,
                          )
                            ? card.image
                            : undefined,
                          ...gallery.map((item) => item.url),
                        ].find(
                          (url) => url && !failedProjectImages.includes(url),
                        );
                        const hasBody = Boolean(title || detail || url);
                        const isMediaOnly = Boolean(
                          image && !title && !description,
                        );
                        if (!image && !hasBody) return null;

                        if (url && !title && !detail && !image) {
                          const destination = new URL(url);
                          const host = destination.hostname.replace(
                            /^www\./,
                            "",
                          );

                          return (
                            <a
                              className="spark-project-link"
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-spark-reveal
                              key={card._id || cardIndex}
                            >
                              <strong>{host}</strong>
                              <span
                                className="spark-project-link__arrow"
                                aria-hidden="true"
                              >
                                ↗
                              </span>
                            </a>
                          );
                        }

                        return (
                          <article
                            className={`spark-project${isMediaOnly ? " spark-project--media-only" : ""}`}
                            data-spark-reveal
                            key={card._id || cardIndex}
                          >
                            {image && (
                              <div className="spark-project__visual">
                                <img
                                  src={image}
                                  alt={
                                    title ||
                                    gallery.find((item) => item.url === image)
                                      ?.name ||
                                    "Project image"
                                  }
                                  loading="lazy"
                                  onError={() =>
                                    setFailedProjectImages((failed) => [
                                      ...failed,
                                      image,
                                    ])
                                  }
                                />
                                {isMediaOnly && detail && (
                                  <button
                                    type="button"
                                    className="spark-project__media-action"
                                    onClick={() => setSelected(card)}
                                    aria-label="View project details"
                                  />
                                )}
                                {isMediaOnly && !detail && url && (
                                  <a
                                    className="spark-project__media-action"
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Visit ${new URL(url).hostname.replace(/^www\./, "")}`}
                                  />
                                )}
                              </div>
                            )}
                            {hasBody && !isMediaOnly && (
                              <div className="spark-project__body">
                                {title && <h4>{title}</h4>}
                                {description && (
                                  <p>{description.slice(0, 190)}</p>
                                )}
                                {detail ? (
                                  <button
                                    type="button"
                                    onClick={() => setSelected(card)}
                                  >
                                    View project{" "}
                                    <span aria-hidden="true">↗</span>
                                  </button>
                                ) : url ? (
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    {title
                                      ? "Visit project"
                                      : `Visit ${new URL(url).hostname.replace(/^www\./, "")}`}{" "}
                                    <span aria-hidden="true">↗</span>
                                  </a>
                                ) : null}
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            </section>
          )}

          {(model.positions.length > 0 || model.education.length > 0) && (
            <section className="spark-section spark-history">
              <div className="spark-section__head" data-spark-reveal>
                <span className="spark-section__badge">Background</span>
                <h2>How I got here.</h2>
              </div>
              <div className="spark-history__columns" data-spark-reveal>
                {model.positions.length > 0 && (
                  <div id="experience">
                    <h3>Experience</h3>
                    {model.positions.map((item, index) => (
                      <article key={item._id || index}>
                        <span>{positionDates(item)}</span>
                        <h4>
                          {[item.title, item.company]
                            .filter(Boolean)
                            .join(" at ")}
                        </h4>
                        {item.location && <p>{item.location}</p>}
                        {plain(item.description) && (
                          <Rich value={item.description} />
                        )}
                      </article>
                    ))}
                  </div>
                )}
                {model.education.length > 0 && (
                  <div id="education">
                    <h3>Education</h3>
                    {model.education.map((item, index) => (
                      <article key={item._id || index}>
                        <span>
                          {dateRange(item.startedAtYear, item.endedAtYear)}
                        </span>
                        <h4>{item.title}</h4>
                        {item.location && <p>{item.location}</p>}
                        {plain(item.description) && (
                          <Rich value={item.description} />
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {model.services.length > 0 && (
            <section className="spark-section spark-services" id="services">
              <div className="spark-section__head" data-spark-reveal>
                <span className="spark-section__badge">Services</span>
                <h2>Ways to work together.</h2>
              </div>
              <div className="spark-services__grid">
                {model.services.map((service, index) => (
                  <article data-spark-reveal key={service._id || index}>
                    <span className="spark-services__number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>{service.name || "Service"}</h3>
                    {plain(service.description) && (
                      <div className="spark-services__description">
                        <strong>Description</strong>
                        <Rich value={service.description} />
                      </div>
                    )}
                    {plain(service.deliverables) && (
                      <div className="spark-services__deliverables">
                        <strong>Deliverables</strong>
                        <Rich value={service.deliverables} />
                      </div>
                    )}
                    {servicePrice(service) && (
                      <p className="spark-services__price">
                        {servicePrice(service)}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {hasContact && (
            <section
              className={`spark-contact${contactAvailable ? " spark-contact--with-form" : ""}`}
              id="contact"
              aria-labelledby="spark-contact-title"
            >
              <div className="spark-contact__intro">
                <span className="spark-section__badge">Contact</span>
                <h2 id="spark-contact-title">
                  Have something
                  <br />
                  in mind?
                </h2>
                <p className="spark-contact__copy">
                  {contactAvailable
                    ? "Tell me about your project. Let’s make it happen."
                    : "Find me on the channels below to start a conversation."}
                </p>
                <div className="spark-contact__links">
                  {model.social.map((item, index) => (
                    <a
                      key={`${item.label}-${index}`}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </div>
              {contactAvailable && (
                <SparkContactMessageForm
                  username={model.username}
                  services={model.services}
                />
              )}
            </section>
          )}
        </>
      )}
      <footer className="spark-footer">
        <span>
          {model.name}
          {model.username && ` · @${model.username}`}
        </span>
        <a href="#top">Back to top ↑</a>
      </footer>
      {selected && (
        <SparkProjectDialog card={selected} onClose={() => setSelected(null)} />
      )}
    </main>
  );
}
