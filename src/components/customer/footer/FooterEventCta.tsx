import { footerEventCta, footerWhatsAppGreenClass } from "@/config/footer";
import { buildBulkEventQuoteUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

export function FooterEventCta() {
  const bulkQuoteUrl = buildBulkEventQuoteUrl();

  return (
    <div className="border-b border-brand-primary-hover bg-brand-primary text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="min-w-0 max-w-2xl">
            <p className="text-lg font-semibold leading-snug sm:text-xl">{footerEventCta.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-white/90 sm:text-base">
              {footerEventCta.subtitle}
            </p>
          </div>
          <div className="flex w-full shrink-0 lg:w-auto lg:justify-end">
            <a
              href={bulkQuoteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold sm:w-auto",
                footerWhatsAppGreenClass,
                "sm:min-w-[14rem]",
              )}
            >
              Request bulk quote on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}