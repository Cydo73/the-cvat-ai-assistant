"use client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";

const objectives = [
  {
    number: "1",
    title: "Getting started",
    description: "Set up CVAT, understand its features and make your first API request.",
  },
  {
    number: "2",
    title: "API & SDK help",
    description: "Explore REST API endpoints, Python SDK methods and code examples.",
  },
  {
    number: "3",
    title: "Troubleshooting",
    description: "Investigate errors, failed requests, authentication and unexpected results.",
  },
  {
    number: "4",
    title: "Documentation guide",
    description: "Find the right documentation and understand how different features work.",
  },
];

const navigation = [
  "Ask the assistant",
  "Troubleshooting",
  "API & SDK",
  "Getting started",
  "Documentation",
];
type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [selectedObjective, setSelectedObjective] = useState<string | null>(null);

const [messages, setMessages] = useState<Message[]>([]);

const [input, setInput] = useState("");

const [isLoading, setIsLoading] = useState(false);


async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const question = input.trim();

  if (!question || isLoading) return;

  const userMessage: Message = {
    id: Date.now(),
    role: "user",
    content: question,
  };

  // Add the user's message to the conversation.
  const updatedMessages = [...messages, userMessage];

  setMessages(updatedMessages);
  setInput("");
  setIsLoading(true);

  try {
    // Send the conversation to our Next.js backend.
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
  messages: updatedMessages
    .slice(-20)
    .map(({ role, content }) => ({
      role,
      content,
    })),
  objective: selectedObjective,
}),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Something went wrong.");
    }

    // Display the actual AI response.
    const assistantMessage: Message = {
      id: Date.now() + 1,
      role: "assistant",
      content: data.answer,
    };

    setMessages((previous) => [
      ...previous,
      assistantMessage,
    ]);

  } catch (error) {
    console.error("Chat error:", error);

    const errorMessage: Message = {
      id: Date.now() + 1,
      role: "assistant",
      content:
        error instanceof Error
          ? error.message
          : "Sorry, I couldn't process your request. Please try again.",
    };

    setMessages((previous) => [
      ...previous,
      errorMessage,
    ]);

  } finally {
    setIsLoading(false);
  }
}


  return (
    <main className="min-h-screen bg-white text-[#172033]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[263px] flex-col bg-[#0D142B] px-2 py-3 text-white md:flex">
        <div className="mb-5 flex items-center gap-3 px-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#F36B21]" />
          <span className="text-lg font-bold">CVAT Assistant</span>
        </div>

        <input
          type="search"
          placeholder="Search"
          className="mb-4 w-full rounded-lg border border-[#303951] bg-[#17213B] px-3 py-2 text-sm text-white outline-none placeholder:text-slate-400 focus:border-[#F36B21]"
        />

        <nav className="space-y-1">
          {navigation.map((item, index) => (
            <a
              key={item}
              href="#assistant"
              className={`block rounded-md px-2 py-2.5 text-sm transition hover:bg-[#202B47] ${
                index === 0 ? "bg-[#202B47] text-white" : "text-slate-300"
              }`}
            >
              {item}
            </a>
          ))}
        </nav>

        <div className="mt-auto border-t border-[#303951] px-2 pt-4 text-xs leading-5 text-slate-400">
          An unofficial community project.
          <br />
          Not affiliated with CVAT.ai.
        </div>
      </aside>

      <div className="md:ml-[263px]">
        <header className="flex items-center justify-between border-b border-gray-200 px-5 py-4 md:hidden">
          <span className="font-bold">
            <span className="mr-2 text-[#F36B21]">■</span>
            CVAT Assistant
          </span>
          <span className="text-sm text-gray-500">Developer support</span>
        </header>

        <div className="mx-auto max-w-[900px] px-6 py-8 md:px-10 md:py-5">
          <section className="rounded-xl bg-[#0D142B] px-7 py-10 text-white md:px-9 md:py-10">
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#F36B21]">
              Unofficial community project
            </p>

            <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              CVAT Developer Assistant
            </h1>

            <p className="mt-4 max-w-[620px] text-base leading-7 text-slate-200">
              Your guide to the CVAT REST API, Python SDK and developer
              documentation. Get practical answers, understand errors and
              work through technical problems.
            </p>

            <a
              href="#assistant"
              className="mt-6 inline-flex rounded-lg bg-[#F36B21] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#df5c16]"
            >
              Ask a question
            </a>
          </section>

          <section className="mt-8">
            <h2 className="mb-4 text-xl font-bold">
              What can I help you with?
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {objectives.map((item) => {
  const isSelected = selectedObjective === item.title;

  return (
    <button
      key={item.number}
      type="button"
      onClick={() => setSelectedObjective(item.title)}
      aria-pressed={isSelected}
      className={`rounded-xl border p-5 text-left transition ${
        isSelected
          ? "border-[#F36B21] bg-[#FFF7F2] shadow-sm"
          : "border-[#E2E2E2] bg-white hover:border-[#F36B21] hover:shadow-sm"
      }`}
    >
                  <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#F36B21] text-sm font-bold text-white">
                    {item.number}
                  </span>

                  <h3 className="font-bold text-[#172033]">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-[#606775]">
                    {item.description}
                  </p>
                    </button>
                    );
                  })}
            </div>
            {selectedObjective && (
  <div className="mt-4 rounded-lg border border-[#F36B21] bg-[#FFF7F2] p-4">
    <p className="text-sm text-[#172033]">
      <strong>Selected objective:</strong> {selectedObjective}
    </p>

    <p className="mt-1 text-sm text-[#606775]">
      Your assistant will use this objective to guide the conversation.
    </p>
  </div>
)}
          </section>

          
<section id="assistant" className="mt-8">
  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
    <h2 className="text-xl font-bold">
      Ask the CVAT Assistant
    </h2>

    {selectedObjective && (
      <span className="rounded-full bg-[#FFF7F2] px-3 py-1 text-xs font-semibold text-[#D95B19]">
        {selectedObjective}
      </span>
    )}
  </div>

  <div className="overflow-hidden rounded-xl border border-[#E2E2E2] bg-white">

    {/* Conversation messages */}
    <div className="min-h-48 space-y-5 p-5">

      {messages.length === 0 && (
        <div className="py-8 text-center">
          <div className="mb-3 text-3xl">💬</div>

          <h3 className="font-bold text-[#172033]">
            Hello! How can I help you with CVAT?
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#606775]">
            Ask me about the REST API, Python SDK, authentication,
            documentation or any technical problem you're facing.
          </p>
        </div>
      )}

      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${
            message.role === "user"
              ? "justify-end"
              : "justify-start"
          }`}
        >
          <div
            className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-6 ${
  message.role === "user"
    ? "bg-[#0D142B] !text-white"
    : "border border-[#E2E2E2] bg-[#F5F6F9] text-[#172033]"
}`}
          >
            <p className="mb-1 text-xs font-bold opacity-70">
              {message.role === "user" ? "You" : "CVAT Assistant"}
            </p>

            <div
  className={
    message.role === "user"
      ? "markdown-content markdown-user"
      : "markdown-content"
  }
>
  <ReactMarkdown remarkPlugins={[remarkGfm]}>
    {message.content}
  </ReactMarkdown>
</div>
          </div>
        </div>
      ))}

      {isLoading && (
        <div className="text-sm text-[#606775]">
          CVAT Assistant is thinking...
        </div>
      )}

    </div>

    {/* Message input */}
    <form
      onSubmit={handleSubmit}
      className="border-t border-[#E2E2E2] p-4"
    >
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
        placeholder="Ask a question about CVAT..."
        rows={3}
        className="w-full resize-y bg-transparent p-2 text-sm leading-6 text-[#172033] outline-none placeholder:text-gray-400"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
        <span className="text-xs text-gray-500">
          Enter to send · Shift + Enter for a new line
        </span>

        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="rounded-lg bg-[#F36B21] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#df5c16] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Sending..." : "Send question"}
        </button>
      </div>
    </form>

  </div>
</section>


          <div className="mt-7 border-l-4 border-[#F36B21] bg-[#F5F6F9] px-4 py-4 text-sm leading-6 text-[#374151]">
            Answers will draw on official CVAT documentation and practical
            examples from the CVAT API Cookbook. Unverified information will
            be identified rather than presented as fact.
          </div>
        </div>
      </div>
    </main>
  );
}
