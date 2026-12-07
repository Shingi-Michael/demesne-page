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
      className={`rounded-[15px] bg-gradient-to-b from-white/30 via-white/[0.06] to-white/[0.06] p-px ${
        glow
          ? "shadow-[0_60px_140px_-30px_rgba(0,0,0,0.9),0_0_90px_-10px_rgba(169,196,255,0.22)]"
          : "shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9)]"
      } ${className}`}
    >
      <div className="relative overflow-hidden rounded-[14px] bg-[#0b0c11]">{children}</div>
    </figure>
  );
}
