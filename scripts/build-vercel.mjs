import { writeFile } from 'node:fs/promises';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Configura SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY en Vercel antes de desplegar.');
}

const config = `window.APP_CONFIG = Object.freeze(${JSON.stringify({ supabaseUrl, supabaseKey })});\n`;
await writeFile(new URL('../public/config.js', import.meta.url), config, 'utf8');
