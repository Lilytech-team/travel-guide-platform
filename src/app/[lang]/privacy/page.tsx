import { ContentPageView, contentPageMetadata } from "@/components/content-page";

export function generateMetadata() {
  return contentPageMetadata("privacy");
}

export default function PrivacyPage() {
  return <ContentPageView slug="privacy" />;
}
