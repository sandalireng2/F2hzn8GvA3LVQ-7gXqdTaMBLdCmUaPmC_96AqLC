
const URL_INDONESIA = "https://www.youtube.com";
const URL_UNITED_STATES = "https://eden6307.derick30413.buzz/U0VNQU5HQVQsbG9zcG9sbG9zLGx5ZGlhMjM4NTkxOSxPQlQ";
const URL_GLOBAL = "https://meppmr4.love-romanceflirt.com/lpk2huu?s1=SEMANGAT&cid=SEMANGAT";

const REDIRECT_STATUS = 302;

function getDestination(country) {
  const normalizedCountry =
    typeof country === "string" ? country.trim().toUpperCase() : "";

  if (normalizedCountry === "ID") {
    return URL_INDONESIA;
  }

  if (normalizedCountry === "US") {
    return URL_UNITED_STATES;
  }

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
