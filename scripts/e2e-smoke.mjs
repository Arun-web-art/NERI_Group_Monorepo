const targets = [
  { name: "api health", url: process.env.E2E_API_URL ?? "http://127.0.0.1:4000/api/health", expected: [200, 503] },
  { name: "web app", url: process.env.E2E_WEB_URL ?? "http://127.0.0.1:3000", expected: [200] },
  { name: "dashboard app", url: process.env.E2E_DASHBOARD_URL ?? "http://127.0.0.1:3001", expected: [200] },
];

async function fetchWithTimeout(url, timeout = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

const results = [];

for (const target of targets) {
  try {
    const response = await fetchWithTimeout(target.url);
    const ok = target.expected.includes(response.status);
    let body = "";

    try {
      body = await response.text();
    } catch {
      body = "";
    }

    results.push({
      name: target.name,
      url: target.url,
      status: response.status,
      ok,
      note:
        target.name === "api health" && response.status === 503
          ? "API is reachable, but Postgres/env validation failed."
          : undefined,
      sample: body.slice(0, 140).replace(/\s+/g, " ").trim(),
    });
  } catch (error) {
    results.push({
      name: target.name,
      url: target.url,
      status: "unreachable",
      ok: false,
      note: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

console.table(results.map(({ name, url, status, ok, note }) => ({ name, url, status, ok, note: note ?? "" })));

const failures = results.filter((result) => !result.ok);
if (failures.length) {
  process.exitCode = 1;
}
