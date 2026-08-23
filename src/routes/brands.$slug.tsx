import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/brands/$slug')({
  component: () => <div>Brand Detail</div>,
})
