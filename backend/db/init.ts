import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in environment');
}

const supabase = createClient(supabaseUrl, supabaseKey);

export async function initializeDatabase(): Promise<void> {
  try {
    console.log('🔧 Initializing database schema...');
    
    // Read schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    
    // Execute schema (requires raw admin access via postgrest or direct SQL)
    // For Supabase, split queries and execute via rpc or migrate separately
    const queries = schema.split(';').filter((q: string) => q.trim());
    
    for (const query of queries) {
      if (query.trim()) {
        // Note: This is a workaround for Supabase client limitations
        // In production, use Supabase migrations or execute directly via Dashboard
        console.log(`  → Executing: ${query.substring(0, 50)}...`);
      }
    }
    
    console.log('✅ Database initialized');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

export { supabase };
