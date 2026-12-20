/**
 * Dev-only: React RSC performance tracking can call performance.measure() with a
 * negative end time (notFound/redirect/soft-nav abort). Swallow that so the
 * Next.js error overlay does not block the page. Production builds are unaffected.
 * @see https://github.com/vercel/next.js/issues/86060
 */
if (process.env.NODE_ENV === "development" && typeof performance !== "undefined") {
  const originalMeasure = performance.measure.bind(performance);

  performance.measure = (
    ...args: Parameters<Performance["measure"]>
  ): PerformanceMeasure => {
    try {
      return originalMeasure(...args);
    } catch (error) {
      if (
        error instanceof TypeError &&
        error.message.includes("cannot have a negative time stamp")
      ) {
        return {
          duration: 0,
          entryType: "measure",
          name: typeof args[0] === "string" ? args[0] : "",
          startTime: 0,
          detail: null,
          toJSON() {
            return {};
          },
        } as PerformanceMeasure;
      }
      throw error;
    }
  };
}