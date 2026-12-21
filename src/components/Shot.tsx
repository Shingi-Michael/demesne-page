import type { ReactNode } from "react";

/**
 * The frame every real screenshot sits in: a lit hairline, a deep shadow and a faint glow.
 * Pass children to draw over the picture (the tour's spotlight does).
 */
export default function Shot({
  children,
  className = "",
  glow = true,
}: {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}) {
  return (
    <figure
      className={`rounded-[11px] bg-gradient-to-b from-white/20 via-white/[0.08] to-white/[0.08] p-px ${
        glow
          ? "shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)]"
          : "shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9)]"
      } ${className}`}
    >
      <div className="relative overflow-hidden rounded-[10px] bg-[#0b0c11]">{children}</div>
    </figure>
  );
}
