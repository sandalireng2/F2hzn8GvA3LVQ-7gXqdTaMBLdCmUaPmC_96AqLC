/**
 * Cloudflare Pages Function: country-based redirect.
 *
 * Country source: Cloudflare request.cf.country (ISO 3166-1 alpha-2).
 * Routing:
 *   ID -> Google Indonesia
 *   US -> Google United States
 *   all other / unavailable country codes -> Google global
 *
 * This is server-side routing; no browser-side IP lookup is used.
 */

const URL_INDONESIA = "https://www.google.co.id/";
const URL_UNITED_STATES = "https://www.google.com/";
const URL_GLOBAL = "https://www.google.com/";

const REDIRECT_STATUS = 302;

function getDestination(country) {
  // Cloudflare normally supplies uppercase ISO country codes.
  // Normalize defensively, then match exact country codes only.
  const normalizedCountry =
    typeof country === "string" ? country.trim().toUpperCase() : "";

  if (normalizedCountry === "ID") {
    return URL_INDONESIA;
  }

  if (normalizedCountry === "US") {
    return URL_UNITED_STATES;
  }

  // All remaining countries, as well as missing/unknown country data,
  // use the global destination instead of failing or misclassifying.
  return URL_GLOBAL;
}

export async function onRequest({ request }) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: {
        "Allow": "GET, HEAD",
        "Content-Type": "text/plain; charset=UTF-8",
        "Cache-Control": "no-store"
      }
    });
  }

  // Cloudflare provides the visitor's country at the edge.
  // If unavailable (for example, local development), getDestination()
  // safely selects the global fallback.
  const country = request.cf?.country;
  const destination = getDestination(country);

  return new Response(null, {
    status: REDIRECT_STATUS,
    headers: {
      "Location": destination,
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      "Pragma": "no-cache",
      "Expires": "0",
      "X-Geo-Country": (
        typeof country === "string" && country.trim()
          ? country.trim().toUpperCase()
          : "UNKNOWN"
      )
    }
  });
}
