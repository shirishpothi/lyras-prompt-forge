-- Create analysis_history table
-- Note: auth.users table already has RLS enabled by Supabase
CREATE TABLE IF NOT EXISTS public.analysis_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    original_prompt TEXT NOT NULL,
    enhanced_prompt TEXT NOT NULL,
    explanation TEXT NOT NULL,
    title TEXT,
    tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Enable Row Level Security on analysis_history
ALTER TABLE public.analysis_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for analysis_history
-- Users can only see their own analysis history
CREATE POLICY "Users can view their own analysis history" ON public.analysis_history
    FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own analysis history
CREATE POLICY "Users can insert their own analysis history" ON public.analysis_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own analysis history
CREATE POLICY "Users can update their own analysis history" ON public.analysis_history
    FOR UPDATE USING (auth.uid() = user_id);

-- Users can delete their own analysis history
CREATE POLICY "Users can delete their own analysis history" ON public.analysis_history
    FOR DELETE USING (auth.uid() = user_id);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER handle_analysis_history_updated_at
    BEFORE UPDATE ON public.analysis_history
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- Create index for better performance
CREATE INDEX IF NOT EXISTS analysis_history_user_id_idx ON public.analysis_history(user_id);
CREATE INDEX IF NOT EXISTS analysis_history_created_at_idx ON public.analysis_history(created_at DESC);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.analysis_history TO authenticated;
GRANT SELECT ON public.analysis_history TO anon;
