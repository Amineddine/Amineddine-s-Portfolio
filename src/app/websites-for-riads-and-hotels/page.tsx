import { landing } from "@/data/landing";
import { LandingRoute, landingMetadata } from "@/components/landing/landingRoute";

const content = landing("hospitality", "en");

export const metadata = landingMetadata(content);

export default function Page() {
  return <LandingRoute content={content} />;
}
