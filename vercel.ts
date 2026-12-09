import { publicPortfolioVercelFunctions, publicPortfolioVercelRewrites } from './config/publicPortfolioLoading.js';

export const config = {
  functions: publicPortfolioVercelFunctions,
  rewrites: publicPortfolioVercelRewrites,
};
