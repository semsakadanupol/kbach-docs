import { versionList } from '../../lib/content';

// The versions of the docs (/versions.json), for the version menu: this one's and every old copy's.
export const dynamic = 'force-static';

export function GET() {
  return Response.json(versionList());
}
