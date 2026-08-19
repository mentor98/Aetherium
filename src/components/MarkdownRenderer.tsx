import React, { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy, Terminal, WrapText } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
  isDark?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, isDark = true }) => {
  return (
    <div className="prose prose-neutral dark:prose-invert max-w-none text-[15px] leading-relaxed break-words">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || "");
            const codeText = String(children).replace(/\n$/, "");
            const isInline = !match && !codeText.includes("\n");

            if (isInline) {
              return (
                <code
                  className="px-1.5 py-0.5 rounded text-xs font-mono font-medium bg-white/10 text-cyan-300 border border-white/10"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            const language = match ? match[1] : "code";
            return <CodeBlock language={language} code={codeText} />;
          },
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 font-medium break-all transition-colors"
              >
                {children}
              </a>
            );
          },
          table({ children }) {
            return (
              <div className="my-4 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.02]">
                <table className="min-w-full divide-y divide-white/10 text-sm">
                  {children}
                </table>
              </div>
            );
          },
          thead({ children }) {
            return (
              <thead className="bg-white/5 text-gray-200 font-semibold text-xs tracking-wider uppercase">
                {children}
              </thead>
            );
          },
          th({ children }) {
            return <th className="px-4 py-2.5 text-left text-gray-300">{children}</th>;
          },
          td({ children }) {
            return (
              <td className="px-4 py-2 text-gray-300 border-t border-white/5">
                {children}
              </td>
            );
          },
          blockquote({ children }) {
            return (
              <div className="p-4 bg-white/5 border-l-2 border-cyan-500 rounded-r-lg my-4 text-gray-300 italic text-sm">
                {children}
              </div>
            );
          },
          ul({ children }) {
            return <ul className="list-disc pl-5 space-y-1.5 my-2.5 text-gray-300">{children}</ul>;
          },
          ol({ children }) {
            return <ol className="list-decimal pl-5 space-y-1.5 my-2.5 text-gray-300">{children}</ol>;
          },
          li({ children }) {
            return <li className="pl-0.5">{children}</li>;
          },
          h1({ children }) {
            return <h1 className="text-xl md:text-2xl font-serif text-white mt-5 mb-3 tracking-wide">{children}</h1>;
          },
          h2({ children }) {
            return <h2 className="text-lg md:text-xl font-serif text-white mt-4 mb-2.5 tracking-wide">{children}</h2>;
          },
          h3({ children }) {
            return <h3 className="text-base md:text-lg font-medium text-white mt-3 mb-2">{children}</h3>;
          },
          p({ children }) {
            return <p className="mb-3 last:mb-0 leading-relaxed text-gray-300">{children}</p>;
          },
          hr() {
            return <hr className="my-4 border-white/10" />;
          }
        }}
      >
        {content}
      </Markdown>
    </div>
  );
};

interface CodeBlockProps {
  language: string;
  code: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const [wrapLines, setWrapLines] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code", err);
    }
  };

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900 text-zinc-100 text-xs md:text-sm shadow-sm font-mono">
      {/* Header bar */}
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-zinc-800/90 border-b border-zinc-700/60 text-zinc-300">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          <Terminal className="w-3.5 h-3.5 text-zinc-400" />
          <span>{language || "text"}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setWrapLines(!wrapLines)}
            title="Toggle word wrap"
            className={`p-1 rounded transition-colors ${
              wrapLines ? "bg-zinc-700 text-zinc-100" : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700/50"
            }`}
          >
            <WrapText className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-700/70 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code body */}
      <div className={`p-4 overflow-x-auto ${wrapLines ? "whitespace-pre-wrap break-words" : "whitespace-pre"}`}>
        <code className="text-zinc-200 leading-relaxed block font-mono text-[13px]">{code}</code>
      </div>
    </div>
  );
};
