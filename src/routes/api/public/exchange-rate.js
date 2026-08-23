import { createFileRoute } from '@tanstack/react-router';
import { getCurrentExchangeRate } from '@/lib/commerce.server';
export const Route = createFileRoute('/api/public/exchange-rate')({
    server: {
        handlers: {
            GET: async () => {
                try {
                    const rate = await getCurrentExchangeRate();
                    return new Response(JSON.stringify({ rate, currency: 'MMK', base: 'USD' }), {
                        headers: { 'Content-Type': 'application/json' }
                    });
                }
                catch (error) {
                    return new Response(JSON.stringify({ error: 'Failed to fetch exchange rate' }), {
                        status: 500,
                        headers: { 'Content-Type': 'application/json' }
                    });
                }
            }
        }
    }
});
