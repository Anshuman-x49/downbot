import type { Metadata } from "next";
import { ConversationWorkspace } from "@/features/conversation";

export const metadata: Metadata = {
  title: "Conversation — DownBot",
  description: "DownBot interactive dummy conversation workspace.",
};

export default function ConversationPage() {
  return <ConversationWorkspace />;
}
