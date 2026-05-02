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

export async function DashboardPage() {
  const health = await getHealth();

  return (
    <div>
      <h2 className="text-2xl font-semibold">Dashboard</h2>
      <p className="mt-2 text-slate-600">System overview and backend health.</p>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="text-lg font-medium">Backend Health</h3>
        <p className="mt-2 text-sm text-slate-600">Source: {apiBaseUrl}/api/health</p>
        <p className="mt-3 text-sm">Status: {health?.status ?? "unreachable"}</p>
        <p className="text-sm">Database: {health?.database ?? "unknown"}</p>
        <p className="text-sm">
          Last Check: {health?.timeUtc ? new Date(health.timeUtc).toLocaleString() : "No response"}
        </p>
        {health?.error ? <p className="mt-3 text-sm text-red-700">Error: {health.error}</p> : null}
      </section>
    </div>
  );
}
