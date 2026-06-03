"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { CopyIcon, MessageSquareIcon, RefreshCcwIcon } from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import { ToolPart } from "@/components/ai-elements/tool";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";

export function Chat() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, regenerate } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const handleSubmit = (message: PromptInputMessage) => {
    if (!message.text.trim()) return;
    sendMessage({ text: message.text });
    setInput("");
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col gap-4 p-4">
      <Conversation className="flex-1">
        <ConversationContent>
          {messages.length === 0 ? (
            <ConversationEmptyState
              icon={<MessageSquareIcon className="size-12" />}
              title="Start a conversation"
              description="Send a message to chat with your Mastra agent"
            />
          ) : (
            messages.map((message, messageIndex) => {
              const isLast = messageIndex === messages.length - 1;
              return (
                <Message from={message.role} key={message.id}>
                  <MessageContent>
                    {message.parts.map((part, i) => {
                      const key = `${message.id}-${i}`;

                      if (part.type === "text") {
                        return (
                          <MessageResponse key={key}>
                            {part.text}
                          </MessageResponse>
                        );
                      }

                      // Tool calls: typed tools come through as
                      // `tool-<name>`, dynamic tools as `dynamic-tool`.
                      if (part.type === "dynamic-tool") {
                        return (
                          <ToolPart
                            key={key}
                            name={part.toolName}
                            state={part.state}
                            input={part.input}
                            output={part.output}
                            errorText={part.errorText}
                          />
                        );
                      }

                      if (part.type.startsWith("tool-")) {
                        const toolPart = part as Extract<
                          typeof part,
                          { toolCallId: string }
                        >;
                        return (
                          <ToolPart
                            key={key}
                            name={part.type.slice("tool-".length)}
                            state={toolPart.state}
                            input={toolPart.input}
                            output={toolPart.output}
                            errorText={toolPart.errorText}
                          />
                        );
                      }

                      return null;
                    })}
                  </MessageContent>
                  {message.role === "assistant" && isLast ? (
                    <MessageActions>
                      <MessageAction label="Retry" onClick={() => regenerate()}>
                        <RefreshCcwIcon className="size-3" />
                      </MessageAction>
                      <MessageAction
                        label="Copy"
                        onClick={() =>
                          navigator.clipboard.writeText(
                            message.parts
                              .filter((p) => p.type === "text")
                              .map((p) => (p.type === "text" ? p.text : ""))
                              .join(""),
                          )
                        }
                      >
                        <CopyIcon className="size-3" />
                      </MessageAction>
                    </MessageActions>
                  ) : null}
                </Message>
              );
            })
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <PromptInput onSubmit={handleSubmit}>
        <PromptInputBody>
          <PromptInputTextarea
            onChange={(e) => setInput(e.currentTarget.value)}
            placeholder="Send a message..."
            value={input}
          />
        </PromptInputBody>
        <PromptInputFooter>
          <PromptInputTools />
          <PromptInputSubmit disabled={!input.trim()} status={status} />
        </PromptInputFooter>
      </PromptInput>
    </div>
  );
}
