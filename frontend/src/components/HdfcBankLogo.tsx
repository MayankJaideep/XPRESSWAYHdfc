import Link from "next/link";

type LogoSize = "sm" | "md" | "lg";
type LogoVariant = "wordmark" | "brandmark";

const SIZES: Record<LogoSize, { cls: string; icon: string }> = {
  sm: { cls: "h-[34px] w-auto", icon: "h-[34px] w-[34px]" },
  md: { cls: "h-[44px] w-auto", icon: "h-[44px] w-[44px]" },
  lg: { cls: "h-[52px] w-auto", icon: "h-[52px] w-[52px]" },
};

export function HdfcBankLogo({
  size = "md",
  href = "/",
  className = "",
  variant = "wordmark",
}: {
  size?: LogoSize;
  href?: string | null;
  className?: string;
  variant?: LogoVariant;
}) {
  const s = SIZES[size];
  const isBrandmark = variant === "brandmark";
  const img = (
    <img
      src={isBrandmark ? "/hdfc-bank-in-logo.png" : "/hdfc-bank-in-brandmark.svg"}
      alt="hdfc.bank.in logo"
      className={`${isBrandmark ? s.icon : s.cls} ${className}`}
    />
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex shrink-0 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70">
        {img}
      </Link>
    );
  }
  return <span className="inline-flex shrink-0 items-center">{img}</span>;
}
