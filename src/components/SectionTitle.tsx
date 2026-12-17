type SectionTitleProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  dark?: boolean;
  level?: 1 | 2 | 3;
};
export default function SectionTitle({
  title,
  description,
  eyebrow,
  dark = false,
  level = 2,
}: SectionTitleProps) {
  const Heading = `h${level}` as const;
  return (
    <div className="mb-10 text-center sm:mb-14">
      {eyebrow && <p className="eyebrow mb-4 justify-center">{eyebrow}</p>}
      <Heading
        className={`font-display text-[clamp(2rem,4.4vw,3rem)] font-bold leading-[1.08] tracking-[-0.015em] ${
          dark ? "text-white" : "text-[#2B2118] dark:text-[#f0e8dc]"
        }`}
      >
        {title}
      </Heading>
      <div className="mx-auto mt-4 flex items-center justify-center gap-3" aria-hidden="true">
        <span className="h-px w-12 rounded-full bg-gradient-to-r from-transparent to-[#C9A227]/80 sm:w-16" />
        <span className="divider-dot block h-1.5 w-1.5 rotate-45 rounded-[2px] bg-[#C9A227]" />
        <span className="h-px w-12 rounded-full bg-gradient-to-l from-transparent to-[#C9A227]/80 sm:w-16" />
      </div>
      {description && (
        <p
          className={`mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed sm:mt-5 sm:text-base sm:leading-[1.75] ${
            dark ? "text-white/70" : "text-[#57503f] dark:text-slate-300"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
