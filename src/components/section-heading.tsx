export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  size = "md",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
  size?: "sm" | "md" | "lg";
}) {
  const alignment = align === "center" ? "mx-auto text-center" : "text-left";

  const titleSize =
    size === "sm"
      ? "text-xl sm:text-2xl"
      : size === "lg"
        ? "text-3xl sm:text-4xl lg:text-5xl"
        : "text-2xl sm:text-3xl";

  return (
    <div className={`mb-8 flex max-w-2xl flex-col gap-2 ${alignment}`}>
      {eyebrow && (
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
          {eyebrow}
        </span>
      )}
      <h2
        className={`font-extrabold tracking-tight text-foreground ${titleSize}`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className="text-sm text-muted-foreground sm:text-base">{subtitle}</p>
      )}
    </div>
  );
}
