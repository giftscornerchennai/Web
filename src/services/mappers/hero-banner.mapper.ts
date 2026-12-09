import type { HeroBanner } from "@/types/catalog";
import type { HeroBannerRow } from "@/types/database";

export function mapHeroBannerRow(row: HeroBannerRow): HeroBanner {
  return {
    id: row.id,
    name: row.name,
    title: row.title,
    subtitle: row.subtitle,
    desktopImageUrl: row.desktop_image_url,
    mobileImageUrl: row.mobile_image_url,
    buttonText: row.button_text,
    destinationType: row.destination_type,
    destinationValue: row.destination_value,
    displayOrder: row.display_order,
    isActive: row.is_active,
    updatedAt: row.updated_at,
  };
}