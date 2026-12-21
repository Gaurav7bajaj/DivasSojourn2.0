import { sanitizeBlogHtml } from "@/app/lib/blogHtml";
import { rewritePublicLinksInHtml } from "@/app/lib/seoUrls";

type BlogContentProps = {
  content: string;
  className?: string;
};

/** Renders sanitized TipTap / legacy blog HTML on the public site. */
export default function BlogContent({ content, className = "" }: BlogContentProps) {
  const html = rewritePublicLinksInHtml(sanitizeBlogHtml(content));

  if (!html) return null;

  return (
    <div
      className={`blog-prose ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
