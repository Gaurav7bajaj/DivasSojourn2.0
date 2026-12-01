import { sanitizeBlogHtml } from "@/app/lib/blogHtml";

type BlogContentProps = {
  content: string;
  className?: string;
};

/** Renders sanitized TipTap / legacy blog HTML on the public site. */
export default function BlogContent({ content, className = "" }: BlogContentProps) {
  const html = sanitizeBlogHtml(content);

  if (!html) return null;

  return (
    <div
      className={`blog-prose ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
