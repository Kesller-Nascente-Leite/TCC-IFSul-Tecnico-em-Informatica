import { useState, type FormEvent } from "react";
import axios from "axios";
import { Bot, MessageCircle, Plus, Send, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import {
  sendTutorMessage,
  type TutorHistoryMessage,
} from "@/features/student/api/tutorStudent.api";

interface ChatMessage {
  id: number;
  role: "student" | "tutor";
  content: string;
}

const MAX_MESSAGE_LENGTH = 4000;
const MAX_CONTEXT_MESSAGES = 8;

function normalizeMathDelimiters(content: string): string {
  return content
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, formula: string) => `$$\n${formula}\n$$`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, formula: string) => `$${formula}$`);
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 504) {
      return "O tutor demorou para responder. Tente uma pergunta mais curta.";
    }
    if (error.response?.status === 503) {
      return "O tutor local está indisponível. Verifique se o Ollama está em execução.";
    }
    if (typeof error.response?.data === "string" && error.response.data) {
      try {
        const parsed = JSON.parse(error.response.data) as { message?: unknown };
        if (typeof parsed.message === "string" && parsed.message) {
          return parsed.message;
        }
      } catch {
        return error.response.data;
      }
    }
    if (
      typeof error.response?.data === "object" &&
      error.response.data !== null &&
      "message" in error.response.data &&
      typeof error.response.data.message === "string"
    ) {
      return error.response.data.message;
    }
  }
  return "Não foi possível falar com o tutor agora. Tente novamente.";
}

export function TutorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = input.trim();
    if (!message || isLoading) return;

    setError("");
    setInput("");
    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "student", content: message },
    ]);
    setIsLoading(true);

    try {
      const history: TutorHistoryMessage[] = messages
        .slice(-MAX_CONTEXT_MESSAGES)
        .map((chatMessage) => ({
          role: chatMessage.role === "student" ? "STUDENT" : "TUTOR",
          content: chatMessage.content,
        }));
      const response = await sendTutorMessage(message, history);
      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "tutor", content: response.message },
      ]);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const startNewConversation = () => {
    if (isLoading) return;
    setMessages([]);
    setError("");
    setInput("");
  };

  return (
    <section className="flex min-h-[calc(100vh-12rem)] flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 flex items-center gap-2 text-sm font-medium text-primary">
            <Bot size={18} /> Tutor IA
          </p>
          <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
            Tire suas dúvidas
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Estude com explicações passo a passo e exemplos em português. O
            contexto fica somente nesta conversa e considera as últimas 8
            mensagens.
          </p>
        </div>
        <ButtonComponent
          type="button"
          variant="outline"
          size="sm"
          onPress={startNewConversation}
          isDisabled={isLoading || messages.length === 0}
        >
          <Plus size={16} /> Nova conversa
        </ButtonComponent>
      </header>

      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div
          className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
          aria-live="polite"
        >
          {messages.length === 0 && (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full bg-primary/10 p-4 text-primary">
                <MessageCircle size={32} />
              </div>
              <h2 className="font-semibold text-text-primary">
                Como posso ajudar?
              </h2>
              <p className="mt-2 max-w-md text-sm text-text-secondary">
                Pergunte sobre uma matéria, peça um exemplo ou solicite um
                exercício para praticar.
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === "student" ? "justify-end" : "justify-start"
              }`}
            >
              {message.role === "tutor" && (
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Bot size={17} />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                  message.role === "student"
                    ? "whitespace-pre-wrap rounded-br-sm bg-primary text-white"
                    : "rounded-bl-sm bg-bg-main text-text-primary"
                }`}
              >
                {message.role === "student" ? (
                  message.content
                ) : (
                  <div className="tutor-markdown">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkMath]}
                      rehypePlugins={[rehypeKatex]}
                    >
                      {normalizeMathDelimiters(message.content)}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
              {message.role === "student" && (
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                  <User size={17} />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 text-sm text-text-secondary">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Bot size={17} />
              </div>
              <span className="animate-pulse">O tutor está pensando...</span>
            </div>
          )}
        </div>

        {error && (
          <p className="border-t border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="border-t border-border p-4 sm:p-6"
        >
          <div className="flex items-end gap-3">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={isLoading}
              rows={3}
              placeholder="Digite sua dúvida..."
              aria-label="Mensagem para o tutor"
              className="min-h-20 flex-1 resize-y rounded-xl border border-border bg-bg-main p-3 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            />
            <ButtonComponent
              type="submit"
              size="lg"
              isLoading={isLoading}
              isDisabled={!input.trim()}
              aria-label="Enviar mensagem"
            >
              <Send size={18} />
              <span className="hidden sm:inline">Enviar</span>
            </ButtonComponent>
          </div>
          <p className="mt-2 text-right text-xs text-text-secondary">
            {input.length}/{MAX_MESSAGE_LENGTH}
          </p>
        </form>
      </div>
    </section>
  );
}
