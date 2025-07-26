import { createRoot } from 'react-dom/client';

import { settingsService } from '@/services/settingsService';

import OnboardingPage from './OnboardingPage';

import '../assets/styles/index.css';

// Initialize settings service for OmniTab functionality
settingsService.initialize();

// Render the onboarding page
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<OnboardingPage />);
}
