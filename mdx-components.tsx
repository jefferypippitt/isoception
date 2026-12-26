import type { MDXComponents } from "mdx/types";
import type { ReactElement } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { headingId } from "@/lib/headings";

// Text is styled by .typeset, around the notes. Code needs a component for its copy button, and a heading for its address.
const components: MDXComponents = {
  h2: ({ children, ...props }) => (
    <h2 id={typeof children === "string" ? headingId(children) : undefined} className="scroll-mt-20" {...props}>
      {children}
    </h2>
  ),
  pre: ({ children }) => {
    const { className, children: code } = (
      children as ReactElement<{ className?: string; children: string }>
    ).props;
    return (
      <div className="not-typeset">
        <CodeBlock code={code.trimEnd()} language={className?.replace("language-", "")} />
      </div>
    );
  },
};

export function useMDXComponents(): MDXComponents {
  return components;
}
