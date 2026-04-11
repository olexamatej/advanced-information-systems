type ApiHealth = {
  status: string;
  database: string;
  timeUtc: string;
  error?: string | null;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5156";

async function getHealth(): Promise<ApiHealth | null> {
  try {
    const response = await fetch(`${apiBaseUrl}/api/health`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as ApiHealth;
  } catch {
    return null;
  }
}

export default async function Home() {
  const health = await getHealth();

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-6 py-14 text-slate-900">
      <h1 className="text-3xl font-semibold">Library Information System</h1>
      <p className="mt-3 text-slate-600">Minimal Next.js frontend + .NET backend + MySQL.</p>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-medium">Backend Health</h2>
        <p className="mt-2 text-sm text-slate-600">Source: {apiBaseUrl}/api/health</p>
        <p className="mt-3 text-sm">Status: {health?.status ?? "unreachable"}</p>
        <p className="text-sm">Database: {health?.database ?? "unknown"}</p>
        <p className="text-sm">
          Last Check: {health?.timeUtc ? new Date(health.timeUtc).toLocaleString() : "No response"}
        </p>
        {health?.error ? <p className="mt-3 text-sm text-red-700">Error: {health.error}</p> : null}
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-medium">Run</h2>
        <div className="mt-3 space-y-1 font-mono text-sm">
          <p>docker compose up -d mysql</p>
          <p>dotnet run --project src/backend/LibraryInformationSystem.Api</p>
          <p>pnpm --dir src/frontend dev</p>
        </div>
      </section>
    </main>
  );
}
