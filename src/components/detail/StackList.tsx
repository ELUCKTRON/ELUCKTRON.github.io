import Tag from '@/components/ui/Tag'

/** Everything a project is built with, below its facts. */
export default function StackList({ items }: { items: string[] }) {
  return (
    <ul
      aria-label="Built with"
      className="mt-6 flex flex-wrap justify-center gap-2 border-t border-border pt-6 first:mt-0 first:border-0 first:pt-0"
    >
      {items.map((item) => (
        <li key={item}>
          <Tag>{item}</Tag>
        </li>
      ))}
    </ul>
  )
}
