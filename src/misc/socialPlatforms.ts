export const socialPlatforms = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "twitter", label: "X" },
  { value: "github", label: "GitHub" },
  { value: "youtube", label: "YouTube" },
  { value: "dribbble", label: "Dribbble" },
  { value: "behance", label: "Behance" },
  { value: "website", label: "Website" },
] as const;

export const socialPlatformLabel = (value?: string) =>
  socialPlatforms.find((platform) => platform.value === value)?.label || value || "Website";
