/** Stars for the top and bottom of the page. `fade` picks which edge they dissolve into. */
export default function Sky({ fade, className = "" }: { fade: "down" | "up"; className?: string }) {
  const mask = fade === "down" ? "fade-down" : "fade-up";
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 overflow-hidden ${mask} ${className}`}>
      <div className="stars absolute inset-0" />
      <div className="stars-b absolute inset-0" />
      <span className="shooting top-[18%] left-[12%]" />
    </div>
  );
}
