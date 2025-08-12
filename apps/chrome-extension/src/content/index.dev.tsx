/**
 * Development version that uses inline styles to avoid style pollution.
 * This prevents the extension from interfering with the host page's styles.
 *
 * @module index.dev
 */

import styles from '../assets/styles/index.css?inline'
import createShadowRoot from '../utils/createShadowRoot'

import ContentV2 from './Content'

const root = createShadowRoot(styles)

root.render(<ContentV2 />)
