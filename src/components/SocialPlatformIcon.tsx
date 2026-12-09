import { FaBehance, FaDribbble, FaGithub, FaInstagram, FaLinkedin, FaTwitter, FaYoutube } from 'react-icons/fa';
import { FiGlobe } from 'react-icons/fi';
import type { IconType } from 'react-icons';

const platformIcons: Record<string, { Icon: IconType; color: string }> = {
  linkedin: { Icon: FaLinkedin, color: 'text-[#0a66c2]' },
  instagram: { Icon: FaInstagram, color: 'text-[#c13584]' },
  twitter: { Icon: FaTwitter, color: 'text-[#1d9bf0]' },
  github: { Icon: FaGithub, color: 'text-[#24292f]' },
  youtube: { Icon: FaYoutube, color: 'text-[#ff0033]' },
  dribbble: { Icon: FaDribbble, color: 'text-[#ea4c89]' },
  behance: { Icon: FaBehance, color: 'text-[#1769ff]' },
  website: { Icon: FiGlobe, color: 'text-slate-700' },
};

export default function SocialPlatformIcon({ platform, className = '' }: { platform?: string; className?: string }) {
  const { Icon, color } = platformIcons[platform?.toLowerCase() || ''] || platformIcons.website;
  return <Icon aria-hidden="true" className={`${color} ${className}`} />;
}
