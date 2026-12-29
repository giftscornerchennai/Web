import { NextResponse } from "next/server";
import { AppError, isAppError, mapSupabaseError } from "@/lib/errors";
import { requireAdminSession } from "@/lib/auth/admin";
import {
  attachmentContentDisposition,
  isAllowedImageKitUrl,
  productImageDownloadFilename,
} from "@/lib/imagekit/allowed-url";
import { getImageKitServerConfig } from "@/lib/imagekit/server";
import { PRODUCT_IMAGE_MAX_BYTES } from "@/lib/images/limits";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const IMAGE_CONTENT_TYPE = /^image\//i;

function jsonError(error: unknown) {
  if (isAppError(error)) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  }
  return NextResponse.json({ error: "Download failed." }, { status: 500 });
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ imageId: string }> },
) {
  try {
    const { imageId } = await context.params;
    if (!imageId || !UUID_RE.test(imageId)) {
      throw new AppError("Invalid image id.", "VALIDATION", 400);
    }

    const imageKit = getImageKitServerConfig();
    if (!imageKit) {
      throw new AppError("ImageKit is not configured.", "CONFIG", 503);
    }

    const { supabase } = await requireAdminSession();

    const { data: imageRow, error: imageError } = await supabase
      .from("product_images")
      .select("id, image_url, display_order, is_primary, product_id")
      .eq("id", imageId)
      .maybeSingle();

    if (imageError) throw mapSupabaseError(imageError);
    if (!imageRow?.image_url) {
      throw new AppError("Image not found.", "NOT_FOUND", 404);
    }

    const { data: productRow, error: productError } = await supabase
      .from("products")
      .select("slug")
      .eq("id", imageRow.product_id)
      .maybeSingle();

    if (productError) throw mapSupabaseError(productError);
    const productSlug = productRow?.slug ?? "product";

    if (!isAllowedImageKitUrl(imageRow.image_url, imageKit.urlEndpoint)) {
      throw new AppError("Image URL is not allowed.", "VALIDATION", 400);
    }

    const upstream = await fetch(imageRow.image_url, {
      signal: AbortSignal.timeout(30_000),
      redirect: "follow",
    });

    if (!upstream.ok) {
      throw new AppError("Could not fetch image from storage.", "UPSTREAM", 502);
    }

    const contentType = upstream.headers.get("content-type") ?? "application/octet-stream";
    if (!IMAGE_CONTENT_TYPE.test(contentType)) {
      throw new AppError("Remote file is not an image.", "UPSTREAM", 502);
    }

    const contentLength = upstream.headers.get("content-length");
    if (contentLength) {
      const len = Number(contentLength);
      if (Number.isFinite(len) && len > PRODUCT_IMAGE_MAX_BYTES) {
        throw new AppError("Image is too large to download.", "VALIDATION", 413);
      }
    }

    const body = await upstream.arrayBuffer();
    if (body.byteLength > PRODUCT_IMAGE_MAX_BYTES) {
      throw new AppError("Image is too large to download.", "VALIDATION", 413);
    }

    const filename = productImageDownloadFilename({
      productSlug,
      displayOrder: imageRow.display_order,
      imageUrl: imageRow.image_url,
      isPrimary: imageRow.is_primary,
    });

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": contentType.split(";")[0]?.trim() ?? "image/jpeg",
        "Content-Disposition": attachmentContentDisposition(filename),
        "Content-Length": String(body.byteLength),
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}