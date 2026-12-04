// datacenter-mcp-server/src/schemas/limits.ts
// Upper bounds for caller-controlled collections and strings in tool input schemas.
// Limits sit far above realistic use; they exist so oversized payloads are rejected
// up front instead of being validated element by element (GHSA-mrhx-c7xc-m3w5).

/** Only commissioning levels 1-5 exist. */
export const MAX_INCLUDE_LEVELS = 5;

/** A facility has a few dozen MEP systems at most. */
export const MAX_CUSTOM_SYSTEMS = 100;

/** Longest accepted system name, in characters. */
export const MAX_SYSTEM_NAME_LENGTH = 200;

/** Largest accepted white space area for lighting heat gain, in square feet (matches the floor_area_sqft bound). */
export const MAX_LIGHTING_AREA_SQFT = 1_000_000;

/** Longest accepted free-text cooling type description, in characters. */
export const MAX_COOLING_TYPE_LENGTH = 200;
