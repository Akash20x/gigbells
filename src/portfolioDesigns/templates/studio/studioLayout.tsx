import { useState } from "react";
import ReactQuill from "react-quill-new";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import "react-quill-new/dist/quill.bubble.css";
import type { Card, Service } from "../../../misc/types";
import { formatServicePrice } from "../../../misc/servicePricing";
import { hasCardMediaForStyle } from "../../../misc";
import type { PortfolioLayoutProps } from "../../portfolioDesignTypes";
import ProjectDialog from "./studioProjectDialog";
import StudioContactMessageForm from "./studioContactMessageForm";
import PreviewOwnerControls from "../../../components/PreviewOwnerControls";
import {
  dateRange,
  hasDetail,
  link,
  modelFrom,
  plain,
} from "./studioPortfolioMapper";
import "./studioStyles.css";

const Rich = ({ value }: { value: string }) => (
  <ReactQuill value={value} readOnly theme="bubble" />
);

interface HistoryEntryProps {
  title: string;
  dates: string;
  location?: string;
  description?: string;
  heading: "h3" | "h4";
}

function HistoryEntry({
  title,
  dates,
  location,
  description,
  heading: Heading,
}: HistoryEntryProps) {
  const hasDescription = description && plain(description);

  return (
    <article className="studio-history-entry">
      {title && (
        <Heading className="studio-history-entry__title">{title}</Heading>
      )}
      <div className="studio-history-entry__content">
        {(dates || location) && (
          <ul className="studio-history-entry__metadata">
            {dates && (
              <li>
                <FiCalendar aria-hidden="true" />
                {dates}
              </li>
            )}
            {location && (
              <li>
                <FiMapPin aria-hidden="true" />
                {location}
              </li>
            )}
          </ul>
        )}
        {hasDescription && (
          <div className="studio-history-entry__description">
            <Rich value={description} />
          </div>
        )}
      </div>
    </article>
  );
}

const SectionHeading = ({ label, title }: { label: string; title: string }) => (
  <header className="studio-section__head">
    <div>
      <p className="studio-kicker">{label}</p>
      <h2>{title}</h2>
    </div>
  </header>
);

function Project({
  card,
  onOpen,
}: {
  card: Card;
  onOpen: (card: Card) => void;
}) {
  const text = plain(card.body);
  const title = text;
  const detail = hasDetail(card) || title.length > 110;
  const external = link(card.url);
  const excerpt =
    title.length > 110
      ? title.slice(0, 110).replace(/\s+\S*$/, "") + "…"
      : title;
  const website = external ? new URL(external) : null;
  const host = website?.hostname.replace(/^www\./, "");
  const hasImage = hasCardMediaForStyle(card.image, card.mediaKind, card.style);
  const name =
    excerpt ||
    host ||
    (hasImage && !detail ? "Project image" : "Project details");
  const imageOnly = hasImage && !excerpt && !detail && !external;
  return (
    <article
      className={`studio-project ${hasImage ? "studio-project--image" : ""}`}
    >
      {hasImage && (
        <div className="studio-project__visual">
          <img src={card.image} alt={excerpt || name} loading="lazy" />
        </div>
      )}
      {!imageOnly && (
        <div className="studio-project__body">
          <h4
            className={
              name.length > 48 ? "studio-project__title--long" : undefined
            }
          >
            {name}
          </h4>
          {detail ? (
            <button
              type="button"
              onClick={() => onOpen(card)}
              aria-label={`View project details: ${name}`}
            >
              View project details
            </button>
          ) : external ? (
            <a
              href={external}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open link: ${name}`}
            >
              Open link
            </a>
          ) : null}
        </div>
      )}
    </article>
  );
}

function Price({
  service,
  canContact,
}: {
  service: Service;
  canContact: boolean;
}) {
  if (
    !service.feeType ||
    service.feeType.trim().toLowerCase() === "contact for pricing"
  ) {
    return canContact ? (
      <a href="#contact">Contact for pricing</a>
    ) : (
      "Pricing not listed"
    );
  }
  if (service.feeType !== "Fixed fee") return service.feeType || null;
  return formatServicePrice(service);
}

function ServicesSection({
  services,
  canContact,
}: {
  services: Service[];
  canContact: boolean;
}) {
  if (!services.length) return null;

  return (
    <section className="studio-section studio-services" id="services">
      <SectionHeading label="Services" title="Ways to work together" />
      <div className="studio-services__grid">
        {services.map((service, index) => (
          <article key={service._id || index}>
            <div className="studio-services__top">
              <h3>{service.name || "Service"}</h3>
              <span>
                <Price service={service} canContact={canContact} />
              </span>
            </div>
            {plain(service.description) && <Rich value={service.description} />}
            {plain(service.deliverables) && (
              <div>
                <h4>Deliverables</h4>
                <Rich value={service.deliverables} />
              </div>
            )}
            {!!service.skills?.filter(plain).length && (
              <div className="studio-chips">
                {service.skills.filter(plain).map((skill, i) => (
                  <span key={`${skill}-${i}`}>{skill}</span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export default function StudioLayout({ data }: PortfolioLayoutProps) {
  const [selected, setSelected] = useState<Card | null>(null);
  const model = modelFrom(data);
  const contactAvailable = Boolean(data.contactAvailable);

  const hasContact = contactAvailable || model.social.length > 0;
  const hasProjects = model.collections.length > 0;
  const hasProjectEvidence = model.collections.some((collection) =>
    collection.cards.some(
      (card) =>
        hasCardMediaForStyle(card.image, card.mediaKind, card.style) ||
        link(card.url) ||
        hasDetail(card) ||
        plain(card.body).length > 110,
    ),
  );
  const servicesFirst = model.services.length > 0 && !hasProjectEvidence;
  const hasBio = Boolean(plain(model.about));
  const aboutVisible = Boolean(
    hasBio || model.positions.length || model.education.length,
  );
  const backgroundTitle = hasBio
    ? "About"
    : model.positions.length
      ? "Experience"
      : "Education";
  const currentRole = model.positions.find(
    (position) => position.isCurrentPosition && plain(position.title),
  );
  const summary =
    plain(model.description).replace(
      /^Hi,?\s+I['’]m\s+[^—–]+[—–]\s*(\p{L})/iu,
      (_, firstLetter: string) => firstLetter.toUpperCase(),
    ) ||
    [currentRole?.title, currentRole?.company].filter(Boolean).join(" at ") ||
    plain(model.about) ||
    model.services
      .map((service) => plain(service.name))
      .filter(Boolean)
      .slice(0, 3)
      .join(" · ") ||
    model.skills.slice(0, 3).join(" · ");
  const nav = [
    servicesFirst && ["services", "Services"],
    hasProjects && ["work", "Projects"],
    model.skills.length && ["capabilities", "Skills"],
    aboutVisible && ["story", backgroundTitle],
    !servicesFirst && model.services.length > 0 && ["services", "Services"],
    hasContact && ["contact", "Contact"],
  ].filter(Boolean) as string[][];
  const primaryAction =
    nav.find(([id]) => id === "work" || id === "services") ||
    nav.find(([id]) => id === "story") ||
    nav.find(([id]) => id !== "contact" || hasContact);

  return (
    <main className="studio" id="top">
      <header className="studio-header">
        <a className="studio-brand" href="#top">
          {model.name}
          <span className="studio-brand__spark" aria-hidden="true">
            ✳
          </span>
        </a>
        {nav.length > 0 && (
          <nav aria-label="Portfolio sections">
            {nav.map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>
        )}
        <PreviewOwnerControls variant="studio" />
      </header>
      {!model.hasContent ? (
        <div className="studio-state">
          <h1>No portfolio content yet</h1>
          <p>Check back when this profile is updated.</p>
        </div>
      ) : (
        <>
          <section className="studio-hero" aria-labelledby="studio-title">
            <div className="studio-hero__glow" aria-hidden="true" />
            {model.image && (
              <img className="studio-hero__portrait" src={model.image} alt="" />
            )}
            <h1 id="studio-title">{model.name}</h1>
            {summary && (
              <p className="studio-hero__description">
                {summary.length > 240
                  ? `${summary.slice(0, 240).replace(/\s+\S*$/, "")}…`
                  : summary}
              </p>
            )}
            {model.location && (
              <p className="studio-hero__location">
                <FiMapPin aria-hidden="true" />
                <span>Based in {model.location}</span>
              </p>
            )}
            <div className="studio-hero__actions">
              {primaryAction && (
                <a
                  className="studio-button studio-button--dark"
                  href={`#${primaryAction[0]}`}
                >
                  {primaryAction[0] === "contact"
                    ? "Get in touch"
                    : `View ${primaryAction[1].toLowerCase()}`}
                </a>
              )}
              {hasContact && primaryAction?.[0] !== "contact" && (
                <a
                  className="studio-button studio-button--secondary"
                  href="#contact"
                >
                  Get in touch
                </a>
              )}
            </div>
          </section>

          {servicesFirst && (
            <ServicesSection
              services={model.services}
              canContact={hasContact}
            />
          )}

          {hasProjects && (
            <section className="studio-section studio-work" id="work">
              <SectionHeading label="Selected work" title="Projects" />
              <div className="studio-collections">
                {model.collections.map((collection, index) => (
                  <section
                    className="studio-collection"
                    key={collection._id || index}
                  >
                    <h3>{collection.name || "Untitled collection"}</h3>
                    <div className="studio-projects">
                      {collection.cards.map((card, cardIndex) => (
                        <Project
                          key={card._id || cardIndex}
                          card={card}
                          onOpen={setSelected}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </section>
          )}

          {model.skills.length > 0 && (
            <section
              className="studio-section studio-capabilities"
              id="capabilities"
            >
              <SectionHeading label="Capabilities" title="Skills" />
              <div className="studio-capabilities__inner">
                {model.skills.length > 0 && (
                  <div className="studio-chips">
                    {model.skills.map((skill, index) => (
                      <span key={`${skill}-${index}`}>{skill}</span>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {aboutVisible && (
            <section
              className={`studio-section studio-story${hasBio && !model.positions.length && !model.education.length && plain(model.about).length <= 160 ? " studio-story--compact" : ""}`}
              id="story"
            >
              <SectionHeading
                label="Professional background"
                title={backgroundTitle}
              />
              <div className="studio-story__grid">
                {plain(model.about) && (
                  <div className="studio-story__intro">
                    <Rich value={model.about} />
                  </div>
                )}
                <div className="studio-story__history">
                  {model.positions.length > 0 && (
                    <div className="studio-story__history-group">
                      {backgroundTitle !== "Experience" && <h3>Experience</h3>}
                      {model.positions.map((item, index) => (
                        <HistoryEntry
                          key={item._id || index}
                          heading={
                            backgroundTitle === "Experience" ? "h3" : "h4"
                          }
                          title={[item.title, item.company]
                            .filter(Boolean)
                            .join(" at ")}
                          dates={dateRange(
                            [item.startedAt?.month, item.startedAt?.year]
                              .filter(Boolean)
                              .join(" "),
                            item.isCurrentPosition
                              ? "Present"
                              : [item.endedAt?.month, item.endedAt?.year]
                                  .filter(Boolean)
                                  .join(" "),
                          )}
                          location={item.location}
                          description={item.description}
                        />
                      ))}
                    </div>
                  )}
                  {model.education.length > 0 && (
                    <div className="studio-story__history-group">
                      {backgroundTitle !== "Education" && <h3>Education</h3>}
                      {model.education.map((item, index) => (
                        <HistoryEntry
                          key={item._id || index}
                          heading={
                            backgroundTitle === "Education" ? "h3" : "h4"
                          }
                          title={item.title}
                          dates={dateRange(
                            item.startedAtYear,
                            item.endedAtYear,
                          )}
                          location={item.location}
                          description={item.description}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {!servicesFirst && (
            <ServicesSection
              services={model.services}
              canContact={hasContact}
            />
          )}

          {hasContact && (
            <section
              className={`studio-contact${contactAvailable ? " studio-contact--with-form" : ""}`}
              id="contact"
            >
              <div className="studio-contact__intro">
                <h2>Get in touch</h2>
                <p className="studio-contact__copy">
                  {contactAvailable
                    ? "Have a project in mind? Let’s talk about how I can help."
                    : "Find me on the channels below to discuss your next project."}
                </p>
                {model.social.length > 0 && (
                  <div
                    className="studio-contact__links"
                    aria-label="Social links"
                  >
                    {model.social.map((item, index) => (
                      <a
                        key={`${item.url}-${index}`}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              {contactAvailable && (
                <StudioContactMessageForm
                  username={model.username}
                  services={model.services}
                />
              )}
            </section>
          )}
        </>
      )}
      <footer className="studio-footer">
        <span className="studio-footer__username">
          {model.username && `@${model.username}`}
        </span>
        <a className="studio-footer__top" href="#top">
          Back to top
        </a>
      </footer>
      {selected && (
        <ProjectDialog card={selected} onClose={() => setSelected(null)} />
      )}
    </main>
  );
}
