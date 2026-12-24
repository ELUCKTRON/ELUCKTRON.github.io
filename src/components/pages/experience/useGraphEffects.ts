import { useEffect, type RefObject } from 'react'

/**
 * The two effects of the graph, both through data attributes read by graph.css, so neither one
 * renders React: the lines draw themselves when the graph is first seen, and the branch of the
 * role under the pointer or keyboard focus stays lit.
 */
export function useGraphEffects(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const graph = ref.current
    if (!graph) return

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      graph.dataset.drawn = ''
      observer.disconnect()
    })
    observer.observe(graph)

    let focused: string | undefined
    const focus = (slug?: string) => {
      if (slug === focused) return
      focused = slug
      graph.toggleAttribute('data-focused', Boolean(slug))
      for (const branch of graph.querySelectorAll<SVGGElement>('[data-branch]')) {
        branch.toggleAttribute('data-lit', branch.dataset.branch === slug)
      }
    }
    const enter = (event: Event) => {
      const row = event.target instanceof Element ? event.target.closest('[data-role]') : null
      focus(row instanceof HTMLElement ? row.dataset.role : undefined)
    }
    const leave = () => focus()

    graph.addEventListener('pointerover', enter)
    graph.addEventListener('pointerleave', leave)
    graph.addEventListener('focusin', enter)
    graph.addEventListener('focusout', leave)
    return () => {
      observer.disconnect()
      graph.removeEventListener('pointerover', enter)
      graph.removeEventListener('pointerleave', leave)
      graph.removeEventListener('focusin', enter)
      graph.removeEventListener('focusout', leave)
    }
  }, [ref])
}
