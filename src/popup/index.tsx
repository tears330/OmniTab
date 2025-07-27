import styles from '@assets/styles/index.css?inline';
import createShadowRoot from '@utils/createShadowRoot';

import PopupApp from './PopupApp';

// Remove loading spinner
const loadingElement = document.getElementById('loading');
if (loadingElement) {
  loadingElement.style.display = 'none';
}

const root = createShadowRoot(styles);

root.render(<PopupApp />);
