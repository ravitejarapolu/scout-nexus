import Link from "next/link";
import React, { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const NonMemoizedMarkdown = ({ children }: { children: string }) => {
  const components = {
    code: ({ node, inline, className, children, ...props }: any) => {
      const match = /language-(\w+)/.exec(className || "");
      return !inline && match ? (
        <pre
          {...props}
          className={`${className} text-sm w-[80dvw] md:max-w-[500px] overflow-x-scroll bg-scout-slate-700 text-scout-slate-200 p-3 rounded-lg mt-2 border border-scout-slate-600`}
        >
          <code className={match[1]}>{children}</code>
        </pre>
      ) : (
        <code
          className={`${className} text-sm bg-scout-slate-700 text-scout-slate-200 py-0.5 px-1 rounded-md border border-scout-slate-600`}
          {...props}
        >
          {children}
        </code>
      );
    },
    ol: ({ node, children, ...props }: any) => {
      return (
        <ol className="list-decimal list-outside ml-4 space-y-1" {...props}>
          {children}
        </ol>
      );
    },
    li: ({ node, children, ...props }: any) => {
      return (
        <li className="py-1 text-scout-slate-200" {...props}>
          {children}
        </li>
      );
    },
    ul: ({ node, children, ...props }: any) => {
      return (
        <ul className="list-disc list-outside ml-4 space-y-1" {...props}>
          {children}
        </ul>
      );
    },
    strong: ({ node, children, ...props }: any) => {
      return (
        <span className="font-semibold text-scout-slate-100" {...props}>
          {children}
        </span>
      );
    },
    p: ({ node, children, ...props }: any) => {
      return (
        <p className="mb-4 text-scout-slate-200 leading-relaxed" {...props}>
          {children}
        </p>
      );
    },
    h1: ({ node, children, ...props }: any) => {
      return (
        <h1 className="text-xl font-bold text-scout-slate-100 mb-3 mt-6 first:mt-0" {...props}>
          {children}
        </h1>
      );
    },
    h2: ({ node, children, ...props }: any) => {
      return (
        <h2 className="text-lg font-semibold text-scout-slate-100 mb-2 mt-5 first:mt-0" {...props}>
          {children}
        </h2>
      );
    },
    h3: ({ node, children, ...props }: any) => {
      return (
        <h3 className="text-base font-medium text-scout-slate-100 mb-2 mt-4 first:mt-0" {...props}>
          {children}
        </h3>
      );
    },
    a: ({ node, children, ...props }: any) => {
      return (
        <Link
          className="text-blue-400 hover:text-blue-300 hover:underline transition-colors"
          target="_blank"
          rel="noreferrer"
          {...props}
        >
          {children}
        </Link>
      );
    },
    blockquote: ({ node, children, ...props }: any) => {
      return (
        <blockquote 
          className="border-l-4 border-scout-slate-600 pl-4 py-2 bg-scout-slate-700/50 rounded-r-md my-4" 
          {...props}
        >
          <div className="text-scout-slate-300 italic">
            {children}
          </div>
        </blockquote>
      );
    },
  };

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
};

export const Markdown = memo(
  NonMemoizedMarkdown,
  (prevProps, nextProps) => prevProps.children === nextProps.children,
);