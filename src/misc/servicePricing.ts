type PricedService = {
  feeType?: string;
  fixedCost?: {
    currency?: string;
    cost?: string;
    durationType?: string;
  };
};

export const serviceCurrency = (currency?: string) =>
  currency?.toUpperCase() === "USD" ? "USD" : "INR";

export function formatServicePrice(service: PricedService): string {
  if (service.feeType !== "Fixed fee") return service.feeType || "";
  const { currency, cost, durationType } = service.fixedCost || {};
  if (!cost) return "Fixed fee";
  const symbol = serviceCurrency(currency) === "USD" ? "$" : "₹";
  return `${symbol}${cost}${durationType ? ` / ${durationType}` : ""}`;
}
