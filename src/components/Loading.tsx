import LinearProgress from '@mui/material/LinearProgress';
import { Box } from "@mui/material";
import { portfolioLoadingBackground } from '../../config/publicPortfolioLoading';


interface LoadingProps {
  backgroundColor?: string;
}

function defaultLoadingBackground() {
  return portfolioLoadingBackground(document.documentElement.dataset.portfolioDesign);
}

const Loading = ({ backgroundColor }: LoadingProps) => {
  const resolvedBackground = backgroundColor ?? defaultLoadingBackground();
  return (
    <Box aria-busy="true" aria-label="Loading" sx={{ position: 'fixed', inset: 0, zIndex: 100, backgroundColor: resolvedBackground }}>
      <LinearProgress />
    </Box>
  )
}

export default Loading
