// CORS_ORIGIN may list several origins separated by commas (e.g. while moving
// the frontend to a new host). A single origin is returned as a string so cors
// keeps answering with it directly; several are returned as an array, which
// cors matches against the request's Origin header.
export function parseCorsOrigins(value, fallback = "http://localhost:5173") {
    const origins = (value || fallback)
        .split(",")
        .map((origin) => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean);

    return origins.length === 1 ? origins[0] : origins;
}
