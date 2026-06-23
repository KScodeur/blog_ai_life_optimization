const fs = require('fs');
const path = require('path');

function loadEnv(envPath) {
    if (!fs.existsSync(envPath)) return {};
    const content = fs.readFileSync(envPath, 'utf8');
    const lines = content.split(/\r?\n/);
    const env = {};
    for (const line of lines) {
        const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
        if (!m) continue;
        let val = m[2];
        // strip surrounding quotes
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
        }
        env[m[1]] = val;
    }
    return env;
}

(async function main() {
    try {
        const repoRoot = path.resolve(__dirname, '..');
        const envPath = path.join(repoRoot, '.env');
        const env = loadEnv(envPath);

        const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
        const SUPABASE_KEY = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!SUPABASE_URL || !SUPABASE_KEY) {
            console.error('Supabase URL or anon key not found in .env or environment variables.');
            process.exit(2);
        }

        const { createClient } = require('@supabase/supabase-js');
        const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

        console.log('Querying categories...');
        // Try selecting slug and name; some schemas may not have `updated_at`
        let categories = null;
        try {
            const res = await supabase
                .from('categories')
                .select('id, name, slug')
                .order('name');
            categories = res.data;
            if (res.error) throw res.error;
            console.log('Categories found:', (categories || []).length);
            console.log(JSON.stringify(categories, null, 2));
        } catch (errCat) {
            console.error('Error fetching categories (attempt without updated_at):', errCat.message || errCat);
        }

        console.log('\nQuerying published posts (first 50)...');
        const nowStr = new Date().toISOString();
        const { data: posts, error: postErr } = await supabase
            .from('posts')
            .select('id, title, slug, status, scheduled_at, updated_at')
            .eq('status', 'published')
            .or(`scheduled_at.is.null,scheduled_at.lte.${nowStr}`)
            .order('published_at', { ascending: false })
            .limit(50);

        if (postErr) {
            console.error('Error fetching posts:', postErr.message || postErr);
        } else {
            console.log('Published/posts returned:', (posts || []).length);
            console.log(JSON.stringify(posts, null, 2));
        }

        // Quick checks
        if (categories) {
            const wanted = 'apprentissage-optimise';
            const found = categories.find((c) => c.slug === wanted);
            console.log(`\nCheck slug '${wanted}':`, found ? 'FOUND' : 'NOT FOUND');
        }

        process.exit(0);
    } catch (e) {
        console.error('Unexpected error:', e && e.message ? e.message : e);
        process.exit(1);
    }
})();
