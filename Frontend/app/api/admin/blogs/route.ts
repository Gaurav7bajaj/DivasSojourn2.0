import { NextResponse } from "next/server";
import { editorialFromBlogFormData } from "@/app/lib/admin/parseBlogEditorialForm";
import { getAdminSession } from "@/app/lib/admin/session";
import { isEmptyBlogHtml } from "@/app/lib/blogHtml";
import { createBlog, getBlogs } from "@/app/lib/data/blogs";
import { saveUploadedImage, uploadErrorFromCaught } from "@/app/lib/uploads";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const blogs = await getBlogs();
    return NextResponse.json({ blogs });
  } catch {
    return NextResponse.json({ error: "Unable to load blogs." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const title = String(formData.get("title") || "").trim();
    const slug = String(formData.get("slug") || "").trim();
    const excerpt = String(formData.get("excerpt") || "").trim();
    const content = String(formData.get("content") || "").trim();
    const author = String(formData.get("author") || "").trim();
    const published = String(formData.get("published") || "true") === "true";
    const category = String(formData.get("category") || "").trim() || undefined;
    const destination = String(formData.get("destination") || "").trim() || undefined;
    const readingTime = String(formData.get("readingTime") || "").trim() || undefined;
    const featured = String(formData.get("featured") || "false") === "true";
    const removeCover = String(formData.get("removeCoverImage") || "") === "true";
    const existingCover = removeCover
      ? ""
      : String(formData.get("coverImageUrl") || "").trim();
    const coverFile = formData.get("coverImage");

    if (!title || !excerpt || isEmptyBlogHtml(content) || !author) {
      return NextResponse.json(
        { error: "Title, excerpt, content, and author are required." },
        { status: 400 },
      );
    }

    let coverImageUrl = existingCover;
    if (coverFile instanceof File && coverFile.size > 0) {
      const upload = await saveUploadedImage(coverFile, "blogs");
      if (upload.error || !upload.url) {
        return NextResponse.json({ error: upload.error || "Upload failed." }, { status: 400 });
      }
      coverImageUrl = upload.url;
    }

    const editorial = editorialFromBlogFormData(formData);
    if (String(formData.get("showTripCard") || "") === "true" && !editorial.showTripCard) {
      return NextResponse.json(
        {
          error:
            "Upcoming tour card needs tour name, dates, duration, price, and book URL.",
        },
        { status: 400 },
      );
    }

    const blog = await createBlog({
      title,
      slug: slug || undefined,
      excerpt,
      content,
      author,
      published,
      coverImageUrl,
      category,
      categories: category ? [category] : undefined,
      destination,
      readingTime,
      featured,
      editorial,
    });

    return NextResponse.json({ blog }, { status: 201 });
  } catch (error) {
    console.error("Create blog failed", error);
    return NextResponse.json({ error: uploadErrorFromCaught(error) }, { status: 500 });
  }
}
