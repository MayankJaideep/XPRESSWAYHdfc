import Link from "next/link";

type LogoSize = "sm" | "md" | "lg";

const SIZES: Record<LogoSize, { box: string; mark: string; text: string; gap: string; pad: string }> = {
  sm: { box: "h-8 w-8", mark: "h-[18px] w-[18px]", text: "text-[15px] tracking-[0.04em]", gap: "gap-2.5", pad: "px-2.5 py-1.5" },
  md: { box: "h-10 w-10", mark: "h-[22px] w-[22px]", text: "text-lg tracking-[0.04em]", gap: "gap-3", pad: "px-3 py-2" },
  lg: { box: "h-12 w-12", mark: "h-[26px] w-[26px]", text: "text-xl tracking-[0.04em]", gap: "gap-3.5", pad: "px-3.5 py-2.5" },
};

export function HdfcBankLogo({
  size = "md",
  href = "/",
  className = "",
}: {
  size?: LogoSize;
  href?: string | null;
  className?: string;
}) {
  const s = SIZES[size];
  const content = (
    <span
      className={`inline-flex items-center ${s.gap} ${s.pad} bg-[#004B8D] border-2 border-white ${className}`}
      aria-label="HDFC Bank"
    >
      <span className={`relative ${s.box} shrink-0 bg-white`}>
        <span className="absolute left-[2px] top-[2px] h-[28%] w-[28%] border-l-[3px] border-t-[3px] border-[#ED232A]" />
        <span className="absolute right-[2px] top-[2px] h-[28%] w-[28%] border-r-[3px] border-t-[3px] border-[#ED232A]" />
        <span className="absolute bottom-[2px] left-[2px] h-[28%] w-[28%] border-b-[3px] border-l-[3px] border-[#ED232A]" />
        <span className="absolute bottom-[2px] right-[2px] h-[28%] w-[28%] border-b-[3px] border-r-[3px] border-[#ED232A]" />
        <span className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#004B8D] ${s.mark}`} />
      </span>
      <span className={`font-extrabold uppercase text-white leading-none whitespace-nowrap ${s.text}`} style={{ fontFamily: "Arial Black, Arial, sans-serif" }}>
        HDFC BANK
      </span>
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70">
        {content}
      </Link>
    );
  }
  return content;
}
