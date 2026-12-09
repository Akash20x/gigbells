import { CSSProperties, useEffect, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.bubble.css";
import {
  FiArrowUpRight,
  FiBriefcase,
  FiCalendar,
  FiGlobe,
  FiInstagram,
  FiLinkedin,
  FiMapPin,
  FiMessageSquare,
  FiTwitter,
  FiGithub,
  FiYoutube,
} from "react-icons/fi";
import { FaBehance, FaDribbble } from "react-icons/fa";
import type { Card, Education, Position, Service } from "../../../misc/types";
import { hasCardMediaForStyle } from "../../../misc";
import { socialPlatformLabel } from "../../../misc/socialPlatforms";
import type {
  PortfolioCollection,
  PortfolioLayoutProps,
} from "../../portfolioDesignTypes";
import CardDetailDialog from "./midnightCardDetailDialog";
import ContactMessageForm from "./midnightContactMessageForm";
import PreviewOwnerControls from "../../../components/PreviewOwnerControls";
import {
  createTestDesignModel,
  formatEducationDates,
  formatPositionDates,
  formatServicePrice,
  getExternalUrl,
  hasCardDetail,
  hasText,
  plainText,
} from "./midnightPortfolioMapper";
import "./midnightStyles.css";

const MidnightLayout = ({ data }: PortfolioLayoutProps) => {
  const [detailCard, setDetailCard] = useState<Card | null>(null);
  const [activeSkillIndex, setActiveSkillIndex] = useState(0);

  const model = createTestDesignModel(data);
  const skillCount = model.skills.length;

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let rotation: number | undefined;

    const updateRotation = () => {
      window.clearInterval(rotation);
      setActiveSkillIndex(0);

      if (skillCount > 1 && !motionPreference.matches) {
        rotation = window.setInterval(() => {
          setActiveSkillIndex((index) => (index + 1) % skillCount);
        }, 3200);
      }
    };

    updateRotation();
    motionPreference.addEventListener("change", updateRotation);

    return () => {
      window.clearInterval(rotation);
      motionPreference.removeEventListener("change", updateRotation);
    };
  }, [skillCount]);

  const profileName = model.name || model.userName || "Portfolio";
  const contactLinks = model.social;
  const showContactChannels = Boolean(
    model.location || contactLinks.length > 0,
  );
  const showContactForm = Boolean(data.contactAvailable);
  const showContact = showContactChannels || showContactForm;
  const sections = [
    hasText(model.about) && { id: "about", label: "About" },
    model.positions.length > 0 && { id: "experience", label: "Experience" },
    model.education.length > 0 && { id: "education", label: "Education" },
    model.collections.length > 0 && { id: "portfolio", label: "Portfolio" },
    model.services.length > 0 && { id: "services", label: "Services" },
    model.skills.length > 0 && { id: "skills", label: "Skills" },
    showContact && { id: "contact", label: "Contact" },
  ].filter(Boolean) as { id: string; label: string }[];

  return (
    <main className="midnight" id="top">
      <header className="midnight-nav">
        <a
          className="midnight-nav__brand"
          href="#top"
          aria-label={`${profileName} home`}
        >
          <span className="midnight-nav__mark" aria-hidden="true">
            &lt; /&gt;
          </span>
          <span>
            <strong>{profileName}</strong>
            {model.userName && <small>@{model.userName}</small>}
          </span>
        </a>

        {sections.length > 0 && (
          <nav aria-label="Portfolio sections">
            {sections.map((section) => (
              <a href={`#${section.id}`} key={section.id}>
                {section.label}
              </a>
            ))}
          </nav>
        )}
        <PreviewOwnerControls variant="midnight" />
      </header>

      {!model.hasContent ? (
        <div className="midnight-empty">
          <h1>No portfolio content yet</h1>
          <p>Check back when this profile has been updated.</p>
        </div>
      ) : (
        <>
          <section className="midnight-hero" aria-labelledby="midnight-title">
            <h1 id="midnight-title">{profileName}</h1>
            {model.skills.length > 0 && (
              <p className="midnight-hero__specialty" aria-live="off">
                <span key={activeSkillIndex} className="midnight-hero__skill">
                  {model.skills[activeSkillIndex % model.skills.length]}
                </span>
              </p>
            )}
            {hasText(model.description) && (
              <p className="midnight-hero__description">{model.description}</p>
            )}
            {model.location && (
              <p className="midnight-hero__location">{model.location}</p>
            )}
          </section>

          {hasText(model.about) && (
            <section className="midnight-section" id="about">
              <SectionHeading label="About" title="A little about me" />
              <div className="midnight-about">
                <RichText value={model.about} />
              </div>
            </section>
          )}

          {model.positions.length > 0 && (
            <section className="midnight-section" id="experience">
              <SectionHeading label="Career trajectory" title="Experience" />
              <ol className="midnight-timeline">
                {model.positions.map((position, index) => (
                  <PositionEntry
                    position={position}
                    key={position._id || index}
                  />
                ))}
              </ol>
            </section>
          )}

          {model.education.length > 0 && (
            <section className="midnight-section" id="education">
              <SectionHeading label="Learning path" title="Education" />
              <div className="midnight-education">
                {model.education.map((item, index) => (
                  <EducationEntry item={item} key={item._id || index} />
                ))}
              </div>
            </section>
          )}

          {model.collections.length > 0 && (
            <section className="midnight-section" id="portfolio">
              <SectionHeading label="Selected work" title="Portfolio" />
              <div className="midnight-collections">
                {model.collections.map((collection, index) => (
                  <PortfolioGroup
                    collection={collection}
                    key={collection._id || index}
                    onOpenDetail={setDetailCard}
                  />
                ))}
              </div>
            </section>
          )}

          {model.services.length > 0 && (
            <section className="midnight-section" id="services">
              <SectionHeading label="Ways to work together" title="Services" />
              <div className="midnight-services">
                {model.services.map((service, index) => (
                  <ServiceEntry service={service} key={service._id || index} />
                ))}
              </div>
            </section>
          )}

          {model.skills.length > 0 && (
            <section className="midnight-section" id="skills">
              <SectionHeading label="Capabilities" title="Skills" />
              <div className="midnight-skills">
                {model.skills.map((skill, index) => (
                  <span key={`${skill}-${index}`}>{skill}</span>
                ))}
              </div>
            </section>
          )}

          {showContact && (
            <section className="midnight-section midnight-contact" id="contact">
              <SectionHeading label="Get in touch" title="Contact" />
              <div
                className={`midnight-contact__layout ${showContactChannels && showContactForm ? "" : "midnight-contact__layout--single"}`}
              >
                {showContactChannels && (
                  <div className="midnight-contact__panel">
                    <h3 className="midnight-contact__heading">
                      <FiMessageSquare aria-hidden="true" />
                      Connect with me
                    </h3>
                    {model.location && (
                      <div className="midnight-contact__location">
                        <span className="midnight-contact__location-icon">
                          <FiMapPin aria-hidden="true" />
                        </span>
                        <span>
                          <span className="midnight-contact__label">
                            Location
                          </span>
                          <strong>{model.location}</strong>
                        </span>
                      </div>
                    )}
                    {contactLinks.length > 0 && (
                      <div className="midnight-contact__links">
                        {contactLinks.map((item, index) => {
                          const platform = item.platform.trim().toLowerCase();
                          const label = socialPlatformLabel(item.platform);
                          const Icon =
                            platform === "linkedin"
                              ? FiLinkedin
                              : platform === "instagram"
                                ? FiInstagram
                                : platform === "twitter"
                                  ? FiTwitter
                                  : platform === "github"
                                    ? FiGithub
                                    : platform === "youtube"
                                      ? FiYoutube
                                      : platform === "dribbble"
                                        ? FaDribbble
                                        : platform === "behance"
                                          ? FaBehance
                                          : FiGlobe;

                          return (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              key={`${item.link}-${index}`}
                            >
                              <Icon aria-hidden="true" />
                              <span>{label}</span>
                              <FiArrowUpRight
                                className="midnight-contact__external"
                                aria-hidden="true"
                              />
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
                {showContactForm && (
                  <ContactMessageForm
                    username={model.userName}
                    services={model.services}
                  />
                )}
              </div>
            </section>
          )}
        </>
      )}

      <footer className="midnight-footer">
        <span>{profileName}</span>
        <a href="#top">Back to top ↑</a>
      </footer>

      {detailCard && (
        <CardDetailDialog
          card={detailCard}
          onClose={() => setDetailCard(null)}
        />
      )}
    </main>
  );
};

const SectionHeading = ({ label, title }: { label: string; title: string }) => (
  <header className="midnight-section__heading">
    <p className="midnight-kicker">{label}</p>
    <h2>{title}</h2>
  </header>
);

const RichText = ({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) => (
  <ReactQuill
    value={value}
    readOnly={true}
    theme="bubble"
    className={`midnight-rich-text ${className}`}
  />
);

const PositionEntry = ({ position }: { position: Position }) => {
  const dates = formatPositionDates(position);

  return (
    <li className="midnight-timeline__item">
      <span className="midnight-timeline__marker" aria-hidden="true">
        <FiBriefcase />
      </span>
      <article className="midnight-timeline__content">
        <header className="midnight-timeline__header">
          <div className="midnight-timeline__identity">
            <div className="midnight-timeline__title-row">
              {position.title && <h3>{position.title}</h3>}
              {position.isCurrentPosition && (
                <span className="midnight-timeline__current">Present role</span>
              )}
            </div>
            {position.company && (
              <p className="midnight-timeline__company">{position.company}</p>
            )}
          </div>
          {(dates || position.location) && (
            <div className="midnight-timeline__meta">
              {dates && (
                <span>
                  <FiCalendar aria-hidden="true" />
                  {dates}
                </span>
              )}
              {position.location && (
                <span>
                  <FiMapPin aria-hidden="true" />
                  {position.location}
                </span>
              )}
            </div>
          )}
        </header>
        {hasText(position.description) && (
          <div className="midnight-timeline__description">
            <RichText value={position.description} />
          </div>
        )}
      </article>
    </li>
  );
};

const EducationEntry = ({ item }: { item: Education }) => (
  <article className="midnight-education__item">
    {formatEducationDates(item) && (
      <p className="midnight-education__date">{formatEducationDates(item)}</p>
    )}
    {item.title && <h3>{item.title}</h3>}
    {item.location && (
      <p className="midnight-education__place">{item.location}</p>
    )}
    {hasText(item.description) && <RichText value={item.description} />}
  </article>
);

const PortfolioGroup = ({
  collection,
  onOpenDetail,
}: {
  collection: PortfolioCollection;
  onOpenDetail: (card: Card) => void;
}) => (
  <div className="midnight-collection">
    {collection.name && (
      <h3 className="midnight-collection__name">{collection.name}</h3>
    )}
    <div className="midnight-cards">
      {collection.cards.map((card, index) => (
        <PortfolioCard
          card={card}
          collectionName={collection.name}
          key={card._id || index}
          onOpenDetail={onOpenDetail}
        />
      ))}
    </div>
  </div>
);

const PortfolioCard = ({
  card,
  collectionName,
  onOpenDetail,
}: {
  card: Card;
  collectionName: string;
  onOpenDetail: (card: Card) => void;
}) => {
  const externalUrl = getExternalUrl(card.url);
  const hasDetail = hasCardDetail(card);
  const hasImage = hasCardMediaForStyle(card.image, card.mediaKind, card.style);
  const bodyText = plainText(card.body);
  const isPlaceholder = bodyText.toLowerCase() === "say more";
  const textBlockCount = card.body?.match(/<(?:p|li|h[1-6])\b/gi)?.length || 0;
  const opensDetail = hasDetail;
  const urlLabel =
    externalUrl?.replace(/^https?:\/\//i, "").split(/[/?#]/)[0] || "";
  const longBody = !isPlaceholder && bodyText.length > 75;
  const needsTallCover = longBody || textBlockCount > 3;
  const title =
    !isPlaceholder && bodyText && !longBody
      ? bodyText
      : !hasImage
        ? urlLabel || (!longBody ? collectionName : "")
        : "";
  const accessibleName =
    title ||
    (!isPlaceholder && bodyText.slice(0, 90)) ||
    collectionName ||
    "portfolio item";
  const validColor = /^#[0-9a-f]{6}$/i.test(card.color || "");
  const opacity = Math.min(100, Math.max(0, card.opacity || 0)) / 100;
  const cardStyle = validColor
    ? ({
        "--card-accent": card.color,
        "--card-wash": `${card.color}${Math.round(opacity * 70)
          .toString(16)
          .padStart(2, "0")}`,
      } as CSSProperties)
    : undefined;

  return (
    <article
      className={`midnight-card midnight-card--${card.style} ${card.size === "large" ? "midnight-card--large" : ""} ${needsTallCover ? "midnight-card--tall" : ""} ${!hasDetail ? "midnight-card--no-detail" : ""}`}
      style={cardStyle}
    >
      <div
        className={`midnight-card__feature ${hasImage ? "midnight-card__feature--image" : ""} ${hasImage && !isPlaceholder && bodyText ? "midnight-card__feature--image-with-text" : ""}`}
      >
        {hasImage && (
          <img
            src={card.image}
            alt={title ? "" : `${collectionName || "Portfolio"} artwork`}
            loading="lazy"
          />
        )}
        <div className="midnight-card__feature-top">
          {!hasImage && collectionName && (
            <span className="midnight-card__category">{collectionName}</span>
          )}
          {(opensDetail || externalUrl) && (
            <span className="midnight-card__open" aria-hidden="true">
              <FiArrowUpRight />
            </span>
          )}
        </div>
        {title && <h4 className="midnight-card__title">{title}</h4>}
        {!isPlaceholder && longBody && (
          <RichText value={card.body} className="midnight-card__feature-text" />
        )}
      </div>
      {opensDetail ? (
        <button
          type="button"
          className="midnight-card__hit-area"
          onClick={() => onOpenDetail(card)}
          aria-label={`View details for ${accessibleName}`}
        />
      ) : externalUrl ? (
        <a
          className="midnight-card__hit-area"
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${accessibleName}`}
        />
      ) : null}
    </article>
  );
};

const ServiceEntry = ({ service }: { service: Service }) => {
  const price = formatServicePrice(service);
  const feeType = service.feeType?.trim();
  const isFixedFee = feeType === "Fixed fee";

  return (
    <article className="midnight-service">
      <div className="midnight-service__top">
        {service.name && <h3>{service.name}</h3>}
        {feeType && (
          <div className="midnight-service__pricing">
            {isFixedFee && (
              <span className="midnight-service__fee-type">{feeType}</span>
            )}
            <p className="midnight-service__price">
              {isFixedFee && price !== feeType ? price : feeType}
            </p>
          </div>
        )}
      </div>
      {hasText(service.description) && <RichText value={service.description} />}
      {hasText(service.deliverables) && (
        <div className="midnight-service__deliverables">
          <h4>Deliverables</h4>
          <RichText value={service.deliverables} />
        </div>
      )}
      {service.skills?.some(hasText) && (
        <div className="midnight-tags">
          {service.skills.filter(hasText).map((skill, index) => (
            <span key={`${skill}-${index}`}>{skill}</span>
          ))}
        </div>
      )}
    </article>
  );
};

export default MidnightLayout;
