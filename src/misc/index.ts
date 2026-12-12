import { emojiMap } from "./constant";
import { AxiosError } from "axios";
import { createElement, type ReactNode } from "react";
import { SiClaude, SiOpenai } from "react-icons/si";


export function getRGBA(color: string, opacity: number) {
    const hexToRGB = (hex: string) => {
      const bigint = parseInt(hex.slice(1), 16);
      return {
        r: (bigint >> 16) & 255,
        g: (bigint >> 8) & 255,
        b: bigint & 255,
      };
    };
  
    const { r, g, b } = hexToRGB(color);
    return `rgba(${r}, ${g}, ${b}, ${opacity / 100})`; // Convert opacity to a 0-1 scale
}

export type CardMediaKind = 'image' | 'gif';

// Cards saved before mediaKind was introduced are identified from their URL.
export const getCardMediaKind = (image?: string, mediaKind?: CardMediaKind): CardMediaKind | null => {
  if (!image) return null;
  if (mediaKind === 'image' || mediaKind === 'gif') return mediaKind;
  return /\.gif(?:$|[?#])/i.test(image) ? 'gif' : 'image';
};

export const hasCardMediaForStyle = (
  image: string | undefined,
  mediaKind: CardMediaKind | undefined,
  style: 'text' | 'image' | 'text_image' | 'gif',
) => {
  if (style === 'text' || !image) return false;
  const expectedKind: CardMediaKind = style === 'gif' ? 'gif' : 'image';
  return getCardMediaKind(image, mediaKind) === expectedKind;
};
  




const brandedSkillIcons = {
  chatgpt: SiOpenai,
  codex: SiOpenai,
  claude: SiClaude,
  "claude code": SiClaude,
};

export const getSkillEmoji = (skill: string): ReactNode => {
  const lowerSkill = skill.toLowerCase();

  if (lowerSkill === "grok") {
    return createElement(
      "span",
      {
        "aria-hidden": true,
        className: "relative -top-[2px] inline-block h-[1em] w-[1em] shrink-0 overflow-hidden align-middle",
      },
      createElement("img", {
        src: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Grok-feb-2025-logo.svg",
        alt: "",
        className: "block h-full max-w-none",
      }),
    );
  }

  const BrandIcon = brandedSkillIcons[lowerSkill as keyof typeof brandedSkillIcons];

  if (BrandIcon) {
    return createElement(BrandIcon, {
      "aria-hidden": true,
      className: "relative -top-[2px] inline-block h-[1em] w-[1em] shrink-0 align-middle",
    });
  }

  if (emojiMap[lowerSkill as keyof typeof emojiMap]) {
    return emojiMap[lowerSkill as keyof typeof emojiMap];
  }

  const sortedKeys = Object.keys(emojiMap).sort((a, b) => b.length - a.length);
  const match = sortedKeys.find((key) => lowerSkill.includes(key));

  return emojiMap[match as keyof typeof emojiMap] || emojiMap.default;
};



export const isContentEmpty = (html: string) => {
  if (!html) return true; // Null or undefined
  const text = html.replace(/<[^>]+>/g, '').trim(); // Remove all HTML tags and trim whitespace
  return text.length === 0;
};    



export const isValidURL = (url: string) => {
  const regex = /^(ftp|http|https):\/\/[^ "]+$/;
  return regex.test(url);
};  



export const handleAxiosError = (error: unknown) => {
  const axiosError = error as AxiosError;

  if (axiosError.response) {
    const responseData = axiosError.response.data;
    return typeof responseData === "string" ? { message: responseData } : responseData;
  }

  return { message: "An unknown error occurred" };
};
