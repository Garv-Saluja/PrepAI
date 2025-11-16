import React, { useState } from "react";
import { LuCopy, LuCheck, LuCode } from "react-icons/lu";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/* -------------------------------------------------------
   MAIN COMPONENT
------------------------------------------------------- */
const AiResponsePreview = ({ content }) => {
  if (!content) return null;

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      <div className="text-[14px] prose prose-slate dark:prose-invert max-w-none">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            p: ({ children }) => (
              <p className="mb-4 leading-[1.65] text-gray-800">{children}</p>
            ),

            strong: ({ children }) => <strong>{children}</strong>,
            em: ({ children }) => <em>{children}</em>,

            ul: ({ children }) => (
              <ul className="list-disc pl-6 space-y-2 my-4">{children}</ul>
            ),

            ol: ({ children }) => (
              <ol className="list-decimal pl-6 space-y-2 my-4">{children}</ol>
            ),

            li: ({ children }) => <li className="mb-1">{children}</li>,

            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-gray-300 pl-4 italic my-4 text-gray-700">
                {children}
              </blockquote>
            ),

            h1: ({ children }) => (
              <h1 className="text-2xl font-semibold mt-6 mb-4">{children}</h1>
            ),

            h2: ({ children }) => (
              <h2 className="text-xl font-semibold mt-5 mb-3">{children}</h2>
            ),

            h3: ({ children }) => (
              <h3 className="text-lg font-semibold mt-4 mb-2">{children}</h3>
            ),

            a: ({ children, href }) => (
              <a
                className="text-blue-600 hover:underline"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {children}
              </a>
            ),

            hr: () => <hr className="my-6 border-gray-300" />,

            img: ({ src, alt }) => (
              <img
                src={src}
                alt={alt}
                className="my-4 max-w-full rounded-lg shadow"
              />
            ),

            code: ({ inline, className, children, ...props }) => {
              const match = /language-(\w+)/.exec(className || "");
              const language = match ? match[1] : "";

              if (!inline) {
                return (
                  <CodeBlock
                    code={String(children).replace(/\n$/, "")}
                    language={language}
                  />
                );
              }

              return (
                <code
                  className="px-2 py-0.5 bg-gray-200 rounded text-sm"
                  {...props}
                >
                  {children}
                </code>
              );
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
};

/* -------------------------------------------------------
   CODE BLOCK COMPONENT
------------------------------------------------------- */
function CodeBlock({ code, language }) {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="relative my-6 rounded-lg overflow-hidden bg-gray-50 border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-100 border-b border-gray-300">
        <div className="flex items-center space-x-2">
          <LuCode size={16} className="text-gray-500" />
          <span className="text-xs font-semibold text-gray-600 uppercase">
            {language || "CODE"}
          </span>
        </div>

        <button
          onClick={copyCode}
          className="text-gray-500 hover:text-gray-700 relative"
        >
          {copied ? (
            <LuCheck size={16} className="text-green-600" />
          ) : (
            <LuCopy size={16} />
          )}

          {copied && (
            <span className="absolute -top-7 right-0 bg-black text-white text-xs rounded px-2 py-1">
              Copied!
            </span>
          )}
        </button>
      </div>

      <pre className="p-4 overflow-x-auto bg-white text-sm">
        <code className={`language-${language}`}>{code}</code>
      </pre>
    </div>
  );
}

export default AiResponsePreview;
