import { PlaygroundRoute, playgroundMetadata } from '../_site/playground';

export const metadata = playgroundMetadata();

export default function Page() {
  return <PlaygroundRoute />;
}
