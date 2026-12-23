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
        "x-supabase-api-version",
        "x-supabase-client-platform",
        "x-supabase-client-platform-version",
        "x-supabase-client-runtime",
        "x-supabase-client-runtime-version",
    ].join(", "),
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
};

// ==========================================
// JSON RESPONSE
// ==========================================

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
const encryptionKey = Deno.env.get("PHONE_ENCRYPTION_KEY");

if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    throw new Error("Supabase environment configuration is incomplete.");
}

if (!encryptionKey) {
    throw new Error("PHONE_ENCRYPTION_KEY is missing.");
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
// ENCRYPTION
// ==========================================

function decodeBase64(value: string): Uint8Array {
    const binary = atob(value);

    return Uint8Array.from(
        binary,
        char => char.charCodeAt(0)
    );
}

const keyBytes = decodeBase64(encryptionKey);

if (keyBytes.length !== 32) {
    throw new Error("Encryption key must be exactly 32 bytes.");
}

const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
);

async function encryptPhone(phone: string): Promise<string> {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encodedPhone = new TextEncoder().encode(phone);

    const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        cryptoKey,
        encodedPhone
    );

    const encryptedBytes = new Uint8Array(encrypted);

    const combined = new Uint8Array(
        iv.length + encryptedBytes.length
    );

    combined.set(iv);
    combined.set(encryptedBytes, iv.length);

    return "v1:" + btoa(
        Array.from(
            combined,
            byte => String.fromCharCode(byte)
        ).join("")
    );
}

async function decryptPhone(value: string): Promise<string> {
    if (!value.startsWith("v1:")) {
        throw new Error("Invalid encrypted phone format.");
    }

    const combined = decodeBase64(value.slice(3));

    if (combined.length < 29) {
        throw new Error("Invalid encrypted phone data.");
    }

    const iv = combined.slice(0, 12);
    const encrypted = combined.slice(12);

    const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        cryptoKey,
        encrypted
    );

    return new TextDecoder().decode(decrypted);
}

// ==========================================
// VALIDATION
// ==========================================

function isValidPhone(phone: string): boolean {
    return /^\d{11}$/.test(phone);
}

function isValidOptionalText(value: unknown): boolean {
    return (
        value === undefined ||
        value === null ||
        typeof value === "string"
    );
}

function isValidEmployee(
    values: Record<string, unknown>
): boolean {
    return (
        typeof values.f_name === "string" &&
        values.f_name.trim().length > 0 &&

        typeof values.l_name === "string" &&
        values.l_name.trim().length > 0 &&

        typeof values.email === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            values.email.trim()
        ) &&

        typeof values.phone === "string" &&
        isValidPhone(values.phone) &&

        isValidOptionalText(values.m_name) &&
        isValidOptionalText(values.ext_name)
    );
}

function employeePayload(
    values: Record<string, unknown>
) {
    return {
        f_name: (values.f_name as string).trim(),

        m_name:
            typeof values.m_name === "string"
                ? values.m_name.trim()
                : "",

        l_name: (values.l_name as string).trim(),

        ext_name:
            typeof values.ext_name === "string"
                ? values.ext_name.trim()
                : "",

        email: (values.email as string).trim(),

        phone: (values.phone as string).trim(),
    };
}

// ==========================================
// ERROR DETAILS
// ==========================================

function stringifyErrorValue(value: unknown): string | null {
    if (value === undefined || value === null) {
        return null;
    }

    if (typeof value === "string") {
        return value;
    }

    try {
        return JSON.stringify(value, null, 2);
    } catch {
        return String(value);
    }
}

function getErrorDetails(error: unknown) {
    if (error instanceof Error) {
        const dbError = error as Error & {
            code?: unknown;
            details?: unknown;
            hint?: unknown;
        };

        return {
            type: "Error",
            name: dbError.name,
            message: dbError.message,
            code: stringifyErrorValue(dbError.code),
            details: stringifyErrorValue(dbError.details),
            hint: stringifyErrorValue(dbError.hint),
            stack: dbError.stack ?? null,
        };
    }

    if (typeof error === "object" && error !== null) {
        const err = error as Record<string, unknown>;

        return {
            type: "Object",
            name: stringifyErrorValue(err.name),
            message:
                stringifyErrorValue(err.message) ??
                stringifyErrorValue(err.error) ??
                "Object error without a message.",
            code: stringifyErrorValue(err.code),
            details: stringifyErrorValue(err.details),
            hint: stringifyErrorValue(err.hint),
            properties: Object.getOwnPropertyNames(error),
            raw: stringifyErrorValue(err),
        };
    }

    return {
        type: typeof error,
        name: null,
        message: stringifyErrorValue(error) ?? "Null or undefined error.",
        code: null,
        details: null,
        hint: null,
        raw: String(error),
    };
}

// ==========================================
// MAIN EDGE FUNCTION
// ==========================================

Deno.serve(async (req: Request) => {

    let currentStage = "Starting function";

    // ==========================================
    // CORS PREFLIGHT
    // ==========================================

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
        // STEP 1: AUTHENTICATION
        // ==========================================

        currentStage = "Authentication";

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
            console.error(
                "Authentication error:",
                JSON.stringify(getErrorDetails(authError))
            );

            return jsonResponse(
                { error: "Invalid or expired session." },
                401
            );
        }

        const userId = userData.user.id;

        // ==========================================
        // STEP 2: ADMINISTRATOR VERIFICATION
        // ==========================================

        currentStage = "Administrator verification";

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

        if (!profile) {
            return jsonResponse(
                { error: "Administrator profile not found." },
                403
            );
        }

        if (profile.is_admin !== true) {
            return jsonResponse(
                { error: "Administrator access required." },
                403
            );
        }

        // ==========================================
        // STEP 3: REQUEST BODY
        // ==========================================

        currentStage = "Reading request body";

        let body: Record<string, unknown>;

        try {
            const parsedBody = await req.json();

            if (
                !parsedBody ||
                typeof parsedBody !== "object" ||
                Array.isArray(parsedBody)
            ) {
                return jsonResponse(
                    { error: "Invalid request body." },
                    400
                );
            }

            body = parsedBody as Record<string, unknown>;

        } catch {
            return jsonResponse(
                { error: "Invalid JSON request." },
                400
            );
        }

        const action = body.action;

        // ==========================================
        // LIST EMPLOYEES
        // ==========================================

        if (action === "list") {
            currentStage = "Listing employees";

            const { data, error } = await supabaseAdmin
                .from("ems-employees")
                .select("*")
                .order("f_name", { ascending: true });

            if (error) throw error;

            currentStage = "Decrypting employee phone numbers";

            const employees = await Promise.all(
                (data ?? []).map(async employee => {
                    let phone = employee.phone ?? "";

                    if (
                        typeof phone === "string" &&
                        phone.startsWith("v1:")
                    ) {
                        phone = await decryptPhone(phone);
                    }

                    return {
                        ...employee,
                        phone,
                    };
                })
            );

            return jsonResponse({ employees });
        }

        // ==========================================
        // CREATE EMPLOYEE
        // ==========================================

        if (action === "create") {
            currentStage = "Validating new employee";

            const values = body.values;

            if (
                !values ||
                typeof values !== "object" ||
                Array.isArray(values) ||
                !isValidEmployee(
                    values as Record<string, unknown>
                )
            ) {
                return jsonResponse(
                    { error: "Invalid employee information." },
                    400
                );
            }

            const employeeValues = employeePayload(
                values as Record<string, unknown>
            );

            currentStage = "Encrypting employee phone number";

            const encryptedPhone = await encryptPhone(
                employeeValues.phone
            );

            currentStage = "Inserting employee into database";

            const { data, error } = await supabaseAdmin
                .from("ems-employees")
                .insert({
                    ...employeeValues,
                    phone: encryptedPhone,
                })
                .select("*")
                .single();

            if (error) throw error;

            return jsonResponse(
                {
                    employee: {
                        ...data,
                        phone: employeeValues.phone,
                    },
                },
                201
            );
        }

        // ==========================================
        // UPDATE EMPLOYEE
        // ==========================================

        if (action === "update") {
            currentStage = "Validating employee update";

            const id = body.id;
            const values = body.values;

            if (
                typeof id !== "string" ||
                !values ||
                typeof values !== "object" ||
                Array.isArray(values) ||
                !isValidEmployee(
                    values as Record<string, unknown>
                )
            ) {
                return jsonResponse(
                    { error: "Invalid employee information." },
                    400
                );
            }

            const employeeValues = employeePayload(
                values as Record<string, unknown>
            );

            currentStage = "Encrypting updated phone number";

            const encryptedPhone = await encryptPhone(
                employeeValues.phone
            );

            currentStage = "Updating employee in database";

            const { data, error } = await supabaseAdmin
                .from("ems-employees")
                .update({
                    ...employeeValues,
                    phone: encryptedPhone,
                })
                .eq("id", id)
                .select("*")
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                return jsonResponse(
                    { error: "Employee not found." },
                    404
                );
            }

            return jsonResponse({
                employee: {
                    ...data,
                    phone: employeeValues.phone,
                },
            });
        }

        // ==========================================
        // DELETE EMPLOYEE
        // ==========================================

        if (action === "delete") {
            currentStage = "Validating employee deletion";

            const id = body.id;

            if (typeof id !== "string") {
                return jsonResponse(
                    { error: "Invalid employee ID." },
                    400
                );
            }

            currentStage = "Deleting employee from database";

            const { data, error } = await supabaseAdmin
                .from("ems-employees")
                .delete()
                .eq("id", id)
                .select("id")
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                return jsonResponse(
                    { error: "Employee not found." },
                    404
                );
            }

            return jsonResponse({
                success: true,
            });
        }

        return jsonResponse(
            { error: "Unknown action." },
            400
        );

    } catch (error) {

        const details = getErrorDetails(error);

        console.error(
            "EMPLOYEE FUNCTION DIAGNOSTICS:",
            JSON.stringify(
                {
                    stage: currentStage,
                    error: details,
                },
                null,
                2
            )
        );

        return jsonResponse(
            {
                error: "The employee operation could not be completed.",
                stage: currentStage,
                details,
            },
            500
        );
    }
});