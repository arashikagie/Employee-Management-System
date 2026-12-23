
import { createClient } from "npm:@supabase/supabase-js@2";

// ==========================================
// CORS CONFIGURATION
// ==========================================

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": [
        "authorization",
        "x-client-info",
        "apikey",
        "content-type",
    ].join(", "),
    "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(data: unknown, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
        },
    });
}

// ==========================================
// ENVIRONMENT VARIABLES
// ==========================================

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    throw new Error("Supabase environment configuration is incomplete.");
}

// ==========================================
// SUPABASE CLIENTS
// ==========================================

const supabaseAdmin = createClient(
    supabaseUrl,
    serviceRoleKey,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    }
);

const supabaseAuth = createClient(
    supabaseUrl,
    anonKey,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    }
);

// ==========================================
// MAIN EDGE FUNCTION
// ==========================================

Deno.serve(async (req: Request) => {

    if (req.method === "OPTIONS") {
        return new Response("ok", {
            status: 200,
            headers: corsHeaders,
        });
    }

    if (req.method !== "POST") {
        return jsonResponse(
            { error: "Method not allowed." },
            405
        );
    }

    try {

        // ==========================================
        // STEP 1: AUTHENTICATE ADMINISTRATOR
        // ==========================================

        const authorization = req.headers.get("Authorization");

        if (!authorization?.startsWith("Bearer ")) {
            return jsonResponse(
                { error: "Authentication required." },
                401
            );
        }

        const token = authorization.slice(7);

        const {
            data: userData,
            error: authError,
        } = await supabaseAuth.auth.getUser(token);

        if (authError || !userData.user) {
            return jsonResponse(
                { error: "Invalid or expired session." },
                401
            );
        }

        const userId = userData.user.id;

        // ==========================================
        // STEP 2: VERIFY ADMINISTRATOR PERMISSION
        // ==========================================

        const supabaseUser = createClient(
            supabaseUrl,
            anonKey,
            {
                global: {
                    headers: {
                        Authorization: authorization,
                    },
                },
                auth: {
                    autoRefreshToken: false,
                    persistSession: false,
                },
            }
        );

        const {
            data: profile,
            error: profileError,
        } = await supabaseUser
            .from("ems-users")
            .select("is_admin")
            .eq("id", userId)
            .maybeSingle();

        if (profileError) {
            throw profileError;
        }

        if (!profile || profile.is_admin !== true) {
            return jsonResponse(
                { error: "Administrator access required." },
                403
            );
        }

        // ==========================================
        // STEP 3: VALIDATE REQUEST
        // ==========================================

        const body = await req.json();

        const fullName =
            typeof body.full_name === "string"
                ? body.full_name.trim()
                : "";

        const email =
            typeof body.email === "string"
                ? body.email.trim().toLowerCase()
                : "";

        const isAdmin = body.is_admin;

        if (!fullName || fullName.length > 150) {
            return jsonResponse(
                { error: "Please provide a valid full name." },
                400
            );
        }

        if (
            !email ||
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            return jsonResponse(
                { error: "Please provide a valid email address." },
                400
            );
        }

        if (typeof isAdmin !== "boolean") {
            return jsonResponse(
                { error: "Invalid administrator permission." },
                400
            );
        }

        // ==========================================
        // STEP 4: SEND INVITATION
        // ==========================================

        const { data: inviteData, error: inviteError } =
            await supabaseAdmin.auth.admin.inviteUserByEmail(
                email,
                {
                    redirectTo:
                        "http://localhost:5173/set-password",
                    data: {
                        full_name: fullName,
                    },
                }
            );

        if (inviteError) {
            console.error("Invitation error:", inviteError.message);

            return jsonResponse(
                { error: inviteError.message },
                400
            );
        }

        if (!inviteData.user) {
            return jsonResponse(
                { error: "Invitation did not return a user account." },
                500
            );
        }

        // ==========================================
        // STEP 5: UPDATE PROFILE PERMISSION
        // ==========================================

        const { data: updatedProfile, error: updateError } =
            await supabaseAdmin
                .from("ems-users")
                .update({
                    full_name: fullName,
                    email,
                    is_admin: isAdmin,
                })
                .eq("id", inviteData.user.id)
                .select("id, full_name, email, is_admin")
                .maybeSingle();

        if (updateError || !updatedProfile) {
            console.error(
                "Profile update error:",
                updateError?.message
            );

            return jsonResponse(
                {
                    error:
                        "The invitation was sent, but the user profile could not be updated. Please check the profile in Supabase before retrying.",
                },
                500
            );
        }

        // ==========================================
        // STEP 6: SUCCESS
        // ==========================================

        return jsonResponse(
            {
                success: true,
                message: "User invitation sent successfully.",
                user: updatedProfile,
            },
            201
        );

    } catch (error) {

        console.error("USER FUNCTION ERROR:", error);

        return jsonResponse(
            {
                error: "The user invitation could not be completed.",
            },
            500
        );
    }
});
