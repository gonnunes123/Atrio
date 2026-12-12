// Mantém o projeto Supabase ativo com uma consulta mínima (sem acessar dados sensíveis).
// Agendado via Vercel Cron em vercel.json (1x por dia às 12:00 UTC / 09:00 BRT).
const DEFAULT_SUPABASE_URL = "https://qmtcwxcbcpdsmnooxgan.supabase.co";
const DEFAULT_SUPABASE_KEY = "sb_publishable_TyB5Pdo3awtaHLmfPyuOPQ_5EczRow-";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }

  const supabaseUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL)
    .trim()
    .replace(/\/+$/, "");
  const supabaseKey = (
    process.env.SUPABASE_PUBLISHABLE_KEY || DEFAULT_SUPABASE_KEY
  ).trim();

  const headers = {
    apikey: supabaseKey,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (supabaseKey.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${supabaseKey}`;
  }

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/keep_alive`, {
      method: "POST",
      headers,
      body: "{}",
    });

    const text = await response.text();
    let payload = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = text;
    }

    if (!response.ok) {
      const hint =
        response.status === 404
          ? "Função public.keep_alive() não encontrada no Supabase. Execute o SQL de criação no SQL Editor."
          : undefined;
      return res.status(502).json({
        ok: false,
        status: response.status,
        error: payload,
        ...(hint ? { hint } : {}),
        timestamp: new Date().toISOString(),
      });
    }

    return res.status(200).json({
      ok: true,
      result: payload,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : "Erro ao contatar o Supabase",
      timestamp: new Date().toISOString(),
    });
  }
};
