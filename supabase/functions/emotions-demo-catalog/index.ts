const allowedOrigin = 'https://nayarawatanuki.github.io';

Deno.serve(async (request) => {
    const headers = {
        'Access-Control-Allow-Origin': allowedOrigin,
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        Vary: 'Origin',
    };
    const origin = request.headers.get('Origin');
    if (origin && origin !== allowedOrigin) return new Response(null, { status: 403, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'GET') return new Response(null, { status: 405, headers });

    const path = new URL(request.url).pathname;
    const version = /^(?:\/functions\/v1)?\/emotions-demo-catalog\/(legacy|tcc)$/.exec(path)?.[1];
    if (!version) return new Response(null, { status: 404, headers });

    const host = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!host || !key) return new Response(null, { status: 503, headers });

    try {
        const response = await fetch(new URL('/rest/v1/rpc/emotions_demo_catalog', host), {
            method: 'POST',
            headers: {
                apikey: key,
                Authorization: 'Bearer ' + key,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ version }),
            signal: AbortSignal.timeout(4000),
        });
        if (!response.ok) return new Response(null, { status: 503, headers });
        return Response.json(await response.json(), { headers });
    } catch {
        return new Response(null, { status: 503, headers });
    }
});
