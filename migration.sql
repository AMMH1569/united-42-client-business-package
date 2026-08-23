-- Enum for AI knowledge types
DO $$ BEGIN
    CREATE TYPE public.knowledge_type AS ENUM ('product', 'policy', 'general', 'delivery', 'payment', 'brand', 'category');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- AI Knowledge Base Table
CREATE TABLE IF NOT EXISTS public.ai_knowledge (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    content text NOT NULL,
    type public.knowledge_type NOT NULL DEFAULT 'general',
    is_published boolean DEFAULT true,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    created_by uuid REFERENCES auth.users(id)
);

-- AI Conversation History Table
CREATE TABLE IF NOT EXISTS public.ai_conversations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id),
    session_id text, -- For anonymous users
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

-- AI Messages Table
CREATE TABLE IF NOT EXISTS public.ai_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
    role text NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content text NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_knowledge TO authenticated;
GRANT ALL ON public.ai_knowledge TO service_role;
GRANT SELECT ON public.ai_knowledge TO anon;

GRANT SELECT, INSERT, UPDATE ON public.ai_conversations TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.ai_conversations TO anon;
GRANT ALL ON public.ai_conversations TO service_role;

GRANT SELECT, INSERT ON public.ai_messages TO authenticated;
GRANT SELECT, INSERT ON public.ai_messages TO anon;
GRANT ALL ON public.ai_messages TO service_role;

-- RLS
ALTER TABLE public.ai_knowledge ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Public can read published knowledge" ON public.ai_knowledge
    FOR SELECT USING (is_published = true);

CREATE POLICY "Admins can manage knowledge" ON public.ai_knowledge
    FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can manage their own conversations" ON public.ai_conversations
    FOR ALL USING (auth.uid() = user_id OR (user_id IS NULL AND session_id IS NOT NULL));

CREATE POLICY "Users can manage their own messages" ON public.ai_messages
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.ai_conversations
            WHERE id = ai_messages.conversation_id
            AND (user_id = auth.uid() OR (user_id IS NULL AND session_id IS NOT NULL))
        )
    );

-- Seed some initial knowledge
INSERT INTO public.ai_knowledge (title, content, type) VALUES
('United 42 Contact Info', 'You can contact UNITED 42 via Phone at +95 9 123 456 789, Viber at the same number, or our Facebook page. We are located in Yangon, Myanmar.', 'general'),
('KBZ Pay Instructions', 'To pay via KBZ Pay: 1. Open KBZ Pay app. 2. Select Transfer. 3. Enter our number 09123456789 or scan our QR code. 4. Enter the order amount. 5. Take a screenshot of the successful transaction and upload it in your order details.', 'payment'),
('Delivery Policy', 'We offer delivery across Yangon and major cities in Myanmar. Delivery times are usually 1-3 business days. Delivery fees vary based on location.', 'delivery');
