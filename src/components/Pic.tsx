import { asset } from "../lib";

/** A capture of the app, with a half-size file for small screens. */
export default function Pic({ name, w, h, sizes, className = "", ...rest }: { name: string; w: number; h: number; sizes: string; className?: string; alt: string } & React.ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      src={asset(`${name}.webp`)}
      srcSet={`${asset(`${name}-s.webp`)} ${w / 2}w, ${asset(`${name}.webp`)} ${w}w`}
      sizes={sizes}
      width={w}
      height={h}
      loading="lazy"
      decoding="async"
      className={className}
      {...rest}
    />
  );
}
