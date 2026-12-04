// datacenter-mcp-server/src/schemas/limits.ts
// Upper bounds for caller-controlled collections and strings in tool input schemas.
// Limits sit far above realistic use; they exist so oversized payloads are rejected
// up front instead of being validated element by element (GHSA-mrhx-c7xc-m3w5).

/** Commissioning levels are 1-5; 10 leaves room for repeated entries. */
export const MAX_INCLUDE_LEVELS = 10;

/** A facility has a few dozen MEP systems at most. */
export const MAX_CUSTOM_SYSTEMS = 100;

/** Longest accepted system name, in characters. */
export const MAX_SYSTEM_NAME_LENGTH = 200;

/** Longest accepted free-text cooling type description, in characters. */
export const MAX_COOLING_TYPE_LENGTH = 200;
