import { HomeRoute, homeMetadata } from './_site/home';

export const metadata = homeMetadata();

export default function Page() {
  return <HomeRoute />;
}
