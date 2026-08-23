import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/products/$slug')({
  component: () => <div>Product Detail</div>,
})
