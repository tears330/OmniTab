import { createRoot } from 'react-dom/client';

import ContentV2 from '@/content/Content';
import { settingsService } from '@/services/settingsService';
import createShadowRoot from '@/utils/createShadowRoot';

import OnboardingPage from './OnboardingPage';

import '../assets/styles/index.css';

// Initialize settings service for OmniTab functionality
settingsService.initialize();

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fadeIn {
    animation: fadeIn 0.5s ease-out;
  }
  @keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
`;
document.head.appendChild(style);

// Initialize OmniTab content script functionality
const isDev = import.meta.env.DEV;

if (isDev) {
  // Development: Handle HMR for CSS
  const container = document.createElement('div');
  const styleElement = document.querySelector('style[data-vite-dev-id]');

  if (styleElement) {
    const shadowRoot = container.attachShadow({ mode: 'open' });
    shadowRoot.appendChild(styleElement.cloneNode(true));
    document.body.appendChild(container);

    const omniTabRoot = createRoot(shadowRoot);
    omniTabRoot.render(<ContentV2 />);
  }
} else {
  // Production: Use inline styles
  import('../assets/styles/index.css?inline').then((styles) => {
    const omniTabRoot = createShadowRoot(styles.default);
    omniTabRoot.render(<ContentV2 />);
  });
}

// Render the onboarding page
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<OnboardingPage />);
}
