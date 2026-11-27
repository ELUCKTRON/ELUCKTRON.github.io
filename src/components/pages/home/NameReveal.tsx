/**
 * The name appears letter by letter (under one second). Screen readers get the plain name;
 * visitors who ask for reduced motion see it at once.
 */
export default function NameReveal({ name }: { name: string }) {
  return (
    <>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true">
        {[...name].map((letter, index) => (
          <span
            key={index}
            className="inline-block motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:fill-mode-both motion-safe:duration-500"
            style={{ animationDelay: `${index * 35}ms` }}
          >
            {letter === ' ' ? ' ' : letter}
          </span>
        ))}
      </span>
    </>
  )
}
