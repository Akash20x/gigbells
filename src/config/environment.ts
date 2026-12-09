const requiredPublicEnvironmentVariable = (name: string): string => {
  const value = import.meta.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} is not configured`);
  }

  return value;
};

export const backendApiUrl = requiredPublicEnvironmentVariable(
  "PORTAL_BACKEND_API_URL",
).replace(/\/$/, "");
