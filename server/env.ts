/**
 * Load .env and let it win over the ambient environment.
 *
 * Some shells (and this dev harness) export an EMPTY `ANTHROPIC_API_KEY`, and
 * dotenv refuses to overwrite a variable that already exists — so without
 * `override: true` our real key in .env would be ignored. Import this module
 * FIRST (before any route that reads process.env at load time).
 */
import dotenv from 'dotenv';

dotenv.config({ override: true });
