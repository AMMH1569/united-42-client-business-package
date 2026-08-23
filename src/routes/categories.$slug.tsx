import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/categories/$slug')({
  component: () => <div>Category Detail</div>,
})
