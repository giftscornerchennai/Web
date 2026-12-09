import type { AvailabilityStatus } from "@/types/database";

export type CartValidateRequestLine = {
  lineKey: string;
  productId: string;
  quantity: number;
  customisationNotes: string;
};

export type ValidatedCartLine = {
  lineKey: string;
  productId: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  quantity: number;
  minimumOrderQuantity: number;
  customisationNotes: string;
  unitPrice: number | null;
  currency: string;
  subtotal: number | null;
  availabilityStatus: AvailabilityStatus;
  allowsCustomisation: boolean;
  /** True when product is published, available enough to enquire, and MOQ/tier rules pass. */
  canCheckout: boolean;
  messages: string[];
  missing: boolean;
};

export type CartValidationResult = {
  lines: ValidatedCartLine[];
  totalPieces: number;
  estimatedSubtotal: number | null;
  currency: string;
  hasBlockingIssues: boolean;
  summaryMessages: string[];
};