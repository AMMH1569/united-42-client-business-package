import { createFileRoute } from '@tanstack/react-router'
import { getSettings } from '@/lib/api.functions'

export const Route = createFileRoute('/api/public/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { message, history = [] } = await request.json() as { message: string, history: any[] }
          const settings = await getSettings();
          
          if (!settings['ai_enabled']?.enabled) {
            return new Response(JSON.stringify({ error: "AI support is currently disabled" }), { status: 403 });
          }

          // Note: In a real app, you would use ai_gateway from @lovable/ai-gateway
          // after enabling it in the console. For now, we'll return a mock response
          // to avoid build errors until the integration is fully configured.
          return new Response(JSON.stringify({
            choices: [{
              message: {
                role: 'assistant',
                content: "I'm the UNITED 42 assistant. How can I help you today?"
              }
            }]
          }), {
            headers: { 'Content-Type': 'application/json' }
          });
        } catch (error) {
          console.error('AI Chat Error:', error);
          return new Response(JSON.stringify({ error: 'Failed to process chat request' }), { status: 500 });
        }
      }
    }
  }
})

