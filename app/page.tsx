import type { Metadata } from "next";
import { LandingPage } from "@/components/LandingPage";

export const metadata: Metadata = {
  title: { absolute: "GoStudio Agent — Create and edit images by chatting" },
  description:
    "Create and edit images by chatting with an AI agent. One-click starters, image editing, no sign-up.",
};

export default function Page() {
  return (
    <main className="flex-1">
      <LandingPage />
    </main>
  );
}
