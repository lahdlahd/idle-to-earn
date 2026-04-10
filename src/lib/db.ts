import { Pool } from "pg";

let pool: Pool | null = null;
let schemaEnsured = false;

export type LedgerEvent = {
  id: number;
  eventType: "deposit" | "withdraw" | "earning" | "route-fallback";
  walletAddress: string | null;
  amountUsd: number;
  chainId: number | null;
  strategyId: string | null;
  routeProvider: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
};

function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!pool) {
    pool = new Pool({
      connectionString,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
    });
  }

  return pool;
}

export async function ensureSchema() {
  if (schemaEnsured) {
    return;
  }

  const client = await getPool().connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS ledger_events (
        id SERIAL PRIMARY KEY,
        event_type TEXT NOT NULL,
        wallet_address TEXT,
        amount_usd NUMERIC(18, 2) NOT NULL,
        chain_id INTEGER,
        strategy_id TEXT,
        route_provider TEXT,
        metadata JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS yield_snapshots (
        id SERIAL PRIMARY KEY,
        wallet_address TEXT,
        total_earned_usd NUMERIC(18, 2) NOT NULL,
        daily_earned_usd NUMERIC(18, 2) NOT NULL,
        apy NUMERIC(8, 2) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    schemaEnsured = true;
  } finally {
    client.release();
  }
}

export async function insertLedgerEvent(input: {
  eventType: LedgerEvent["eventType"];
  walletAddress?: string;
  amountUsd: number;
  chainId?: number;
  strategyId?: string;
  routeProvider?: string;
  metadata?: Record<string, unknown>;
}) {
  await ensureSchema();

  await getPool().query(
    `
      INSERT INTO ledger_events (event_type, wallet_address, amount_usd, chain_id, strategy_id, route_provider, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `,
    [
      input.eventType,
      input.walletAddress ?? null,
      input.amountUsd,
      input.chainId ?? null,
      input.strategyId ?? null,
      input.routeProvider ?? null,
      JSON.stringify(input.metadata ?? {}),
    ],
  );
}

export async function insertYieldSnapshot(input: {
  walletAddress?: string;
  totalEarnedUsd: number;
  dailyEarnedUsd: number;
  apy: number;
}) {
  await ensureSchema();

  await getPool().query(
    `
      INSERT INTO yield_snapshots (wallet_address, total_earned_usd, daily_earned_usd, apy)
      VALUES ($1, $2, $3, $4)
    `,
    [input.walletAddress ?? null, input.totalEarnedUsd, input.dailyEarnedUsd, input.apy],
  );
}

export async function getRecentLedgerEvents(walletAddress?: string, limit = 25): Promise<LedgerEvent[]> {
  await ensureSchema();

  const query = walletAddress
    ? {
        text: `
          SELECT id, event_type, wallet_address, amount_usd, chain_id, strategy_id, route_provider, metadata, created_at
          FROM ledger_events
          WHERE wallet_address = $1
          ORDER BY created_at DESC
          LIMIT $2
        `,
        values: [walletAddress, limit],
      }
    : {
        text: `
          SELECT id, event_type, wallet_address, amount_usd, chain_id, strategy_id, route_provider, metadata, created_at
          FROM ledger_events
          ORDER BY created_at DESC
          LIMIT $1
        `,
        values: [limit],
      };

  const result = await getPool().query(query);
  return result.rows.map((row) => ({
    id: Number(row.id),
    eventType: row.event_type,
    walletAddress: row.wallet_address,
    amountUsd: Number(row.amount_usd),
    chainId: row.chain_id == null ? null : Number(row.chain_id),
    strategyId: row.strategy_id,
    routeProvider: row.route_provider,
    metadata: row.metadata ?? {},
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export async function getRecentYieldSnapshots(walletAddress?: string, limit = 30) {
  await ensureSchema();

  const query = walletAddress
    ? {
        text: `
          SELECT total_earned_usd, daily_earned_usd, apy, created_at
          FROM yield_snapshots
          WHERE wallet_address = $1
          ORDER BY created_at DESC
          LIMIT $2
        `,
        values: [walletAddress, limit],
      }
    : {
        text: `
          SELECT total_earned_usd, daily_earned_usd, apy, created_at
          FROM yield_snapshots
          ORDER BY created_at DESC
          LIMIT $1
        `,
        values: [limit],
      };

  const result = await getPool().query(query);
  return result.rows.map((row) => ({
    totalEarnedUsd: Number(row.total_earned_usd),
    dailyEarnedUsd: Number(row.daily_earned_usd),
    apy: Number(row.apy),
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export async function checkDatabaseHealth() {
  try {
    const result = await getPool().query("SELECT NOW() as now");
    return { ok: true, timestamp: result.rows[0]?.now ?? null };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Unknown DB error",
    };
  }
}
