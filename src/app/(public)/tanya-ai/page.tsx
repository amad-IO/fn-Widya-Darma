import SchoolChat from "@/components/chatbot/SchoolChat";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";
import "./chat.css";

export function generateMetadata() {
  return sitePageMetadata("tanya-ai", "Tanya AI");
}

export default async function AskAiPage() {
  return <SchoolChat content={await getSiteContent()} />;
}
