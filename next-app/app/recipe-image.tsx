/** Photos live in the existing uploads directory and can use formats outside Next image optimization. */
export function RecipeImage({
  src,
  alt,
  className
}: {
  src: string
  alt: string
  className?: string
}) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} />
}
