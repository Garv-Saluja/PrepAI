import React, { useState } from "react";
import { LuCopy, LuCheck, LuCode } from "react-icons/lu";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/* ---------------- CODE BLOCK ---------------- */
const CodeBlock = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="my-5 border rounded bg-gray-50">
      <div className="flex justify-between items-center px-3 py-2 bg-gray-100 border-b">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <LuCode /> {language || "code"}
        </div>
        <button onClick={copy}>
          {copied ? <LuCheck size={14} /> : <LuCopy size={14} />}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-sm bg-white">
        <code>{code}</code>
      </pre>
    </div>
  );
};

/* ---------------- MAIN ---------------- */
const AiResponsePreview = ({ content }) => {
  if (!content) return null;

  let text = content;

  // 🔥 FINAL CLEANUP (THIS FIXES YOUR ISSUE)
  if (typeof text === "string") {
    const explanationIndex = text.indexOf('"explanation":');

    if (explanationIndex !== -1) {
      // extract everything after "explanation":
      text = text.slice(explanationIndex + 14);

      // remove starting quotes / colon / spaces
      text = text.replace(/^(\s*")/, "");

      // remove ending "}
      text = text.replace(/"\s*\}\s*$/, "");
    }

    // remove any remaining leading JSON block
    text = text.replace(/^\s*\{[\s\S]*?\}\s*/, "").trim();
  }

  return (
    <div className="prose max-w-none text-gray-800">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ inline, className, children }) {
            const match = /language-(\w+)/.exec(className || "");
            return !inline ? (
              <CodeBlock
                code={String(children).replace(/\n$/, "")}
                language={match?.[1]}
              />
            ) : (
              <code className="bg-gray-200 px-1 rounded">{children}</code>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
};

export default AiResponsePreview;
