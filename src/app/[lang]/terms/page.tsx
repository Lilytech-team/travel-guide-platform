import { ContentPageView, contentPageMetadata } from "@/components/content-page";

export function generateMetadata() {
  return contentPageMetadata("terms");
}

export default function TermsPage() {
  return <ContentPageView slug="terms" />;
}
