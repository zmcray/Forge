const SIZES = { sm: "text-[16px]", md: "text-[18px]", lg: "text-[20px]" };

/** Decorative Material Symbol; the text beside it carries the meaning. */
export default function Icon({ name, size = "md", className = "" }) {
  return (
    <span aria-hidden="true" className={`material-symbols-outlined ${SIZES[size]} ${className}`}>
      {name}
    </span>
  );
}
