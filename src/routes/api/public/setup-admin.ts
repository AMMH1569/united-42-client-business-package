import { createFileRoute } from '@tanstack/react-router';
import { ensureAdminUser } from '@/lib/admin-setup.functions';

export const Route = createFileRoute('/api/public/setup-admin')({
  server: {
    handlers: {
      GET: async () => {
        try {
          // This endpoint is only for initial setup or password reset
          // In a real prod app, you'd secure this with a secret header
          await ensureAdminUser({ data: { password: "united42" } });
          return new Response('Admin password set to united42', { status: 200 });
        } catch (error: any) {
          return new Response(error.message, { status: 500 });
        }
      }
    }
  }
})
