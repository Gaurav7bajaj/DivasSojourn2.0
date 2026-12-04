import { NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/admin/session";
import { getTripById, updateTrip } from "@/app/lib/data/trips";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

/** Quick Live ↔ Draft toggle for the admin trips table. */
export async function PATCH(request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await getTripById(id);
    if (!existing) {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const published =
      typeof body.published === "boolean" ? body.published : !existing.published;

    const trip = await updateTrip(id, { published });
    if (!trip) {
      return NextResponse.json({ error: "Unable to update trip." }, { status: 500 });
    }

    return NextResponse.json({
      trip,
      message: published
        ? trip.status === "past"
          ? "Marked Live. It stays off the menu/listings but the public URL remains open for SEO and leads."
          : "Trip is now Live on the site."
        : "Trip moved to Draft (hidden from listings, menu, and public URL).",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to update publish status." }, { status: 500 });
  }
}
