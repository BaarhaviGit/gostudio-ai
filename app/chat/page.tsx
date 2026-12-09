import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatApp } from "@/components/ChatApp";

export const metadata: Metadata = {
  title: "Chat",
  description: "Create and edit images by chatting with the GoStudio Agent.",
};

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

async function ChatFromParams({ searchParams }: Props) {
  const params = await searchParams;
  const tool = typeof params.tool === "string" ? params.tool : null;

  return <ChatApp initialTool={tool} />;
}

export default function ChatPage({ searchParams }: Props) {
  return (
    <main className="flex-1">
      {/* searchParams is request data; the shell prerenders around it. */}
      <Suspense fallback={<div className="h-dvh" />}>
        <ChatFromParams searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
