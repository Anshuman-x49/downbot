import type { Metadata } from "next";
import { WorkspaceGate } from "@/features/auth";

export const metadata: Metadata = {
  title: "Workspace — DownBot",
  description: "Authenticated DownBot workspace.",
};

export default function HomePage() {
  return <WorkspaceGate />;
}
