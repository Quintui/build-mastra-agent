import { Chat } from "@/components/chat";

export default function Home() {
  return (
    <main className="flex h-screen flex-col bg-background text-foreground">
      <header className="flex items-center border-b px-6 py-4">
        <h1 className="text-base font-semibold">Mastra Agent</h1>
      </header>
      <div className="min-h-0 flex-1">
        <Chat />
      </div>
    </main>
  );
}
