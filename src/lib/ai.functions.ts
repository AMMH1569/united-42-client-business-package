import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";
import { supabase as adminSupabase } from "@/integrations/supabase/client.server";

// --- Providers ---

export interface AIProvider {
  chat(messages: { role: 'user' | 'assistant' | 'system', content: string }[]): Promise<string>;
}

export class MockAIProvider implements AIProvider {
  async chat(messages: { role: 'user' | 'assistant' | 'system', content: string }[]): Promise<string> {
    const lastMessage = messages[messages.length - 1]?.content.toLowerCase() || "";
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (lastMessage.includes('price')) {
      return "I can help you with pricing. Please check the specific product pages for the most up-to-date retail prices. For wholesale inquiries, please ensure you are logged in as a wholesale customer to see volume pricing.";
    }
    
    if (lastMessage.includes('kbz') || lastMessage.includes('pay')) {
      return "To pay via KBZ Pay: 1. Transfer to 09123456789. 2. Take a screenshot. 3. Upload the screenshot in your order details under 'My Account'.";
    }

    return "Thank you for contacting UNITED 42 Support. How can I assist you today with our premium beverage collection?";
  }
}

const currentProvider: AIProvider = new MockAIProvider();

// --- Knowledge Management Functions ---

export const getAIKnowledge = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ publishedOnly: z.boolean().default(true) }).parse(data))
  .handler(async ({ data }) => {
    let query = adminSupabase.from('ai_knowledge').select('*').order('created_at', { ascending: false });
    if (data.publishedOnly) {
      query = (query as any).eq('is_published', true);
    }
    
    const { data: knowledge, error } = await query;
    if (error) throw new Error(error.message);
    return knowledge || [];
  });

export const upsertAIKnowledge = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminOnly])
  .inputValidator((data) => z.object({
    id: z.string().uuid().optional(),
    title: z.string().min(1),
    content: z.string().min(1),
    type: z.enum(['product', 'policy', 'general', 'delivery', 'payment', 'brand', 'category']),
    is_published: z.boolean().default(true),
    metadata: z.record(z.any()).optional(),
  }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await adminSupabase
      .from('ai_knowledge')
      .upsert({ ...data, updated_at: new Date().toISOString(), created_by: context.userId })
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return result;
  });

export const deleteAIKnowledge = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminOnly])
  .inputValidator((data) => z.string().uuid().parse(data))
  .handler(async ({ data: id }) => {
    const { error } = await adminSupabase.from('ai_knowledge').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

// --- Chat Functions ---

export const getConversationHistory = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ conversationId: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { data: messages, error } = await adminSupabase
      .from('ai_messages')
      .select('*')
      .eq('conversation_id', data.conversationId)
      .order('created_at', { ascending: true });
    
    if (error) throw new Error(error.message);
    return messages || [];
  });

export const sendChatMessage = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({
    conversationId: z.string().uuid().optional(),
    message: z.string().min(1),
    sessionId: z.string().optional(),
  }).parse(data))
  .handler(async ({ data }) => {
    let conversationId = data.conversationId;

    if (!conversationId) {
      const { data: conv, error: convError } = await adminSupabase
        .from('ai_conversations')
        .insert({ session_id: data.sessionId })
        .select()
        .single();
      if (convError) throw new Error(convError.message);
      conversationId = conv.id;
    }

    await adminSupabase.from('ai_messages').insert({
      conversation_id: conversationId,
      role: 'user',
      content: data.message
    });

    const { data: knowledge } = await adminSupabase
      .from('ai_knowledge')
      .select('content')
      .eq('is_published', true)
      .limit(5);
    
    const context = knowledge?.map(k => k.content).join('\n\n') || '';

    const systemPrompt = `
      You are the UNITED 42 AI Customer Support Assistant for a premium international liquor business in Myanmar.
      
      RESPONSE RULES:
      - Use ONLY the information provided in the CONTEXT below.
      - If you don't know the answer based on the context, say "I apologize, but I don't have enough reliable information to confirm that. Please contact our human support team via Viber or Phone for assistance."
      - NEVER invent prices, stock availability, or business policies.
      - Be professional, helpful, and premium in tone.
      - Direct customers to Facebook, Viber, or Phone for complex issues.
      
      CONTEXT:
      ${context}
    `;

    const { data: history } = await adminSupabase
      .from('ai_messages')
      .select('role, content')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(10);

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...(history || []).map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    ];

    try {
      const aiResponse = await currentProvider.chat(messages);

      const { data: savedMsg, error: saveError } = await adminSupabase.from('ai_messages').insert({
        conversation_id: conversationId,
        role: 'assistant',
        content: aiResponse
      }).select()
      .single();

      if (saveError) throw new Error(saveError.message);

      return { conversationId: conversationId!, message: savedMsg };
    } catch (err) {
      console.error('AI Error:', err);
      throw new Error('Failed to get AI response');
    }
  });
