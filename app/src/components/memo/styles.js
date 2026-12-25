const BUTTON =
  "min-h-11 px-4 inline-flex items-center justify-center gap-1.5 text-sm font-semibold rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export const PRIMARY = `${BUTTON} bg-primary text-on-primary hover:opacity-90 disabled:opacity-50`;
export const SECONDARY = `${BUTTON} border border-outline-variant text-on-surface hover:bg-surface-container-low`;
export const QUIET = `${BUTTON} text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low`;
export const CARD = "bg-surface-container-lowest border border-outline-variant/50 rounded-xl";
export const FIELD =
  "scroll-my-24 w-full border border-outline-variant rounded-lg text-base sm:text-sm bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent aria-invalid:border-error";
export const PHASE_HEADING = "scroll-mt-24 focus:outline-none text-xl font-bold font-headline text-on-surface";
