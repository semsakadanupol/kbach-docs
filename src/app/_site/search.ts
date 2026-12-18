import { searchEntries } from '../../lib/content';

// --- what search looks through: /search.json ---

export function searchJson(): Response {
  return Response.json(searchEntries());
}
