import { Fraunces, Inter } from "next/font/google";
import { notFound, redirect } from "next/navigation";
import BlogPostView from "../../components/blogs/BlogPostView";
import { resolveBlogEditorial } from "../../data/blogEditorial";
import { canonicalBlogSlug, isRedirectedBlogSlug } from "../../lib/blogRedirects";
import { getBlogBySlug, getPublishedBlogs } from "../../lib/data/blogs";
import { toPublicBlogCard } from "../../lib/data/mappers";

export const revalidate = 3600;

const pageBaseUrl = "https://divassojourn.com/blogs";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (isRedirectedBlogSlug(slug)) {
    redirect(`/blogs/${canonicalBlogSlug(slug)}`);
  }
  const record = await getBlogBySlug(slug);
  const blog = record?.published ? toPublicBlogCard(record) : null;

  if (!blog) {
    return {
      title: "Blog Not Found | Divas Sojourn",
    };
  }

  return {
    title: `${blog.title} | Divas Sojourn Blog`,
    description: blog.excerpt,
    alternates: {
      canonical: `/blogs/${blog.slug}`,
    },
    openGraph: {
      title: blog.title,
      description: blog.excerpt,
      url: `${pageBaseUrl}/${blog.slug}`,
      images: [
        {
          url: blog.image,
          width: 1200,
          height: 630,
          alt: blog.title,
        },
      ],
    },
  };
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  if (isRedirectedBlogSlug(slug)) {
    redirect(`/blogs/${canonicalBlogSlug(slug)}`);
  }
  const record = await getBlogBySlug(slug);

  if (!record || !record.published) {
    notFound();
  }

  const blog = toPublicBlogCard(record);
  const editorial = resolveBlogEditorial(blog.slug, record.editorial);
  const related = (await getPublishedBlogs())
    .filter((item) => item.slug !== blog.slug)
    .slice(0, 3)
    .map(toPublicBlogCard);

  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    image: blog.image,
    datePublished: blog.datePublished,
    author: {
      "@type": "Organization",
      name: blog.author || "Divas Sojourn",
    },
    description: blog.excerpt,
    url: `${pageBaseUrl}/${blog.slug}`,
  };

  return (
    <main className="bg-[#0E0D0C] text-[#F4EFE6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <BlogPostView
        blog={blog}
        editorial={editorial}
        related={related}
        fontClassName={`${fraunces.variable} ${inter.variable}`}
      />
    </main>
  );
}
