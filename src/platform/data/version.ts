// App version surfaced in the UI footer. Sourced from package.json so a single
// bump keeps the manifest, footer, and build in sync.
import pkg from '../../../package.json';

export const APP_VERSION = pkg.version;
