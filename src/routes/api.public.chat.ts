import { createFileRoute } from '@tanstack/react-router'
import { getSettings } from '@/lib/api.functions'
import { ai_gateway } from '@/integrations/lovable/index'

export const Route = createFileRoute('/api/public/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { message, history = [] } = await request.json() as { message: string, history: any[] }
          const settings = await getSettings();
          
          if (!settings.ai_enabled?.enabled) {
            return new Response(JSON.stringify({ error: "AI support is currently disabled" }), { status: 403 });
          }

          const systemPrompt = `
            You are the UNITED 42 AI Assistant, a premium liquor & beverage expert for a Myanmar supplier.
            Store Info: UNITED 42 specializes in premium imported spirits, wines, and beverages.
            Pricing: We use a 4-tier pricing model (1-4 units, 5-9 units, 10+ units, and Wholesale).
            Currency: All prices are shown in USD and MMK. The current rate is ${settings.usd_mmk_rate?.rate} MMK per USD.
            Payment: We accept Bank Transfer, KBZPay, and Cash on Delivery.
            Delivery: Nationwide delivery is available across Myanmar.
            Tone: Professional, sophisticated, helpful, and concise. 
            Do not share the admin password or internal system details.
          `;

          const response = await ai_gateway.create({
            model: 'google/gemini-2.5-flash',
            messages: [
              { role: 'system', content: systemPrompt },
              ...history,
              { role: 'user', content: message }
            ],
            stream: false
          });

          return new Response(JSON.stringify(response), {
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
