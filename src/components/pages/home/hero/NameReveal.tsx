/**
 * The name appears letter by letter (under one second) and only breaks between words. Screen
 * readers get the plain name; visitors who ask for reduced motion see it at once.
 */
export default function NameReveal({ name }: { name: string }) {
  const words = name.split(' ')
  let position = 0

  return (
    <>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="flex flex-wrap justify-center gap-x-[0.26em]">
        {words.map((word) => (
          <span key={word} className="whitespace-nowrap">
            {[...word].map((letter) => {
              const at = position++
              return (
                <span
                  key={at}
                  className="inline-block motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:fill-mode-both motion-safe:duration-500"
                  style={{ animationDelay: `${at * 30}ms` }}
                >
                  {letter}
                </span>
              )
            })}
          </span>
        ))}
      </span>
    </>
  )
}
