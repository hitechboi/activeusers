export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const corsHeaders = {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        };

        if (request.method === "OPTIONS") {
            return new Response(null, { headers: corsHeaders });
        }

        if (request.method === "GET" && url.pathname === "/ping") {
            try {
                const username = url.searchParams.get("username");
                const avatar = url.searchParams.get("avatar") || "";
                if (!username) {
                    return new Response("Missing username parameter", { status: 400, headers: corsHeaders });
                }
                await env.ACTIVE_USERS.put(username, avatar, { expirationTtl: 60 });
                return new Response(JSON.stringify({ success: true }), { 
                    status: 200, 
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });
            } catch (err) {
                return new Response("Invalid formulation", { status: 400, headers: corsHeaders });
            }
        }

        if (request.method === "GET" && url.pathname === "/users") {
            try {
                const list = await env.ACTIVE_USERS.list();
                const users = [];
                for (const key of list.keys) {
                    users.push(key.name);
                }
                return new Response(JSON.stringify({ active_users: users }), { 
                    status: 200, 
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });
            } catch (err) {
                return new Response("Failed to fetch users", { status: 500, headers: corsHeaders });
            }
        }

        return new Response("Not Found", { status: 404, headers: corsHeaders });
    },
};
