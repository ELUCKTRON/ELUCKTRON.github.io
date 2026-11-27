import NeuralNetwork from './NeuralNetwork'

export default function NetworkBlock() {
  return (
    <section aria-labelledby="network-title" className="mt-24">
      <h2 id="network-title" className="text-center text-3xl">
        How I got here
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-pretty text-muted-foreground">
        Hover or tap a node to follow its connections.
      </p>
      <div className="mt-16">
        <NeuralNetwork />
      </div>
    </section>
  )
}
