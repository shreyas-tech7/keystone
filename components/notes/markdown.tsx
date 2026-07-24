"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Safe markdown preview (no raw HTML) with GitHub-flavored extensions. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-note">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node: _node, ...props }) => (
            <a {...props} target="_blank" rel="noopener noreferrer" />
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
