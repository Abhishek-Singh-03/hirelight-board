export type SqlCell = string | number;
export type SqlRow = Record<string, SqlCell>;

export interface SqlTableData {
  name: string;
  columns: string[];
  rows: SqlRow[];
}

export interface SqlExecutionResult {
  success: boolean;
  error?: string;
  columns: string[];
  rows: SqlRow[];
}

export const SQL_CITY_TABLES: Record<string, SqlTableData> = {
  citizens: {
    name: "citizens",
    columns: ["id", "name", "guild", "coins", "xp"],
    rows: [
      { id: 1, name: "Aria", guild: "Rangers", coins: 120, xp: 340 },
      { id: 2, name: "Bram", guild: "Builders", coins: 65, xp: 210 },
      { id: 3, name: "Cora", guild: "Rangers", coins: 145, xp: 410 },
      { id: 4, name: "Dax", guild: "Mages", coins: 90, xp: 295 },
      { id: 5, name: "Elena", guild: "Builders", coins: 180, xp: 520 },
    ],
  },
  market: {
    name: "market",
    columns: ["id", "item_name", "category", "price"],
    rows: [
      { id: 1, item_name: "Oak Compass", category: "Gear", price: 25 },
      { id: 2, item_name: "Vital Potion", category: "Potion", price: 15 },
      { id: 3, item_name: "Rune Lantern", category: "Gear", price: 45 },
      { id: 4, item_name: "Swift Elixir", category: "Potion", price: 30 },
    ],
  },
  quests: {
    name: "quests",
    columns: ["id", "title", "status", "reward"],
    rows: [
      { id: 1, title: "Clear Wolf Bridge", status: "OPEN", reward: 40 },
      { id: 2, title: "Fix Aqueduct", status: "DONE", reward: 55 },
      { id: 3, title: "Guard North Gate", status: "OPEN", reward: 70 },
    ],
  },
  guards: {
    name: "guards",
    columns: ["id", "name", "rank_tier", "level", "city"],
    rows: [
      { id: 1, name: "Thorne", rank_tier: "Captain", level: 8, city: "Citadel" },
      { id: 2, name: "Lina", rank_tier: "Scout", level: 4, city: "Citadel" },
      { id: 3, name: "Kael", rank_tier: "Warden", level: 7, city: "Citadel" },
      { id: 4, name: "Mira", rank_tier: "Captain", level: 9, city: "Outpost" },
    ],
  },
  logs: {
    name: "logs",
    columns: ["id", "suspect", "risk", "flagged"],
    rows: [
      { id: 1, suspect: "Vesper", risk: 9, flagged: 1 },
      { id: 2, suspect: "Odin", risk: 4, flagged: 0 },
      { id: 3, suspect: "Nyx", risk: 10, flagged: 1 },
      { id: 4, suspect: "Rye", risk: 8, flagged: 0 },
    ],
  },
  guilds: {
    name: "guilds",
    columns: ["name", "hall", "mentor"],
    rows: [
      { name: "Rangers", hall: "Greenwood Spire", mentor: "Elder Oak" },
      { name: "Builders", hall: "Stone Foundry", mentor: "Byte" },
      { name: "Mages", hall: "Starlight Archive", mentor: "Pip" },
    ],
  },
  orders: {
    name: "orders",
    columns: ["id", "citizen_id", "item", "amount"],
    rows: [
      { id: 1, citizen_id: 1, item: "Oak Compass", amount: 25 },
      { id: 2, citizen_id: 3, item: "Rune Lantern", amount: 65 },
      { id: 3, citizen_id: 5, item: "Citadel Crest", amount: 90 },
      { id: 4, citizen_id: 2, item: "Vital Potion", amount: 15 },
    ],
  },
};

function stripQuotes(val: string): string {
  const t = val.trim();
  if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
    return t.slice(1, -1);
  }
  return t;
}

function parseLiteral(val: string): SqlCell {
  const t = val.trim();
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  return stripQuotes(t);
}

function lookupField(row: SqlRow, key: string): SqlCell {
  const clean = key.trim();
  if (clean in row) return row[clean];
  const shortKey = clean.includes(".") ? clean.split(".")[1] : clean;
  if (shortKey in row) return row[shortKey];
  for (const k of Object.keys(row)) {
    if (k.toLowerCase() === clean.toLowerCase() || k.toLowerCase().endsWith("." + shortKey.toLowerCase())) {
      return row[k];
    }
  }
  return "";
}

function evaluateCondition(row: SqlRow, expr: string): boolean {
  const m = expr.trim().match(/^([a-zA-Z0-9_.]+)\s*(>=|<=|!=|=|>|<)\s*(.+)$/);
  if (!m) return false;
  const left = lookupField(row, m[1]);
  const op = m[2];
  const right = parseLiteral(m[3]);

  const lNum = typeof left === "number" ? left : Number(left);
  const rNum = typeof right === "number" ? right : Number(right);
  const bothNum = !Number.isNaN(lNum) && !Number.isNaN(rNum) && typeof left === "number" && typeof right === "number";

  switch (op) {
    case "=":
      return String(left).toLowerCase() === String(right).toLowerCase();
    case "!=":
      return String(left).toLowerCase() !== String(right).toLowerCase();
    case ">":
      return bothNum ? lNum > rNum : String(left) > String(right);
    case "<":
      return bothNum ? lNum < rNum : String(left) < String(right);
    case ">=":
      return bothNum ? lNum >= rNum : String(left) >= String(right);
    case "<=":
      return bothNum ? lNum <= rNum : String(left) <= String(right);
    default:
      return false;
  }
}

/**
 * Deterministic SQL query evaluator for SQL City (supports SELECT, DISTINCT,
 * INNER JOIN .. ON, WHERE .. AND .., GROUP BY, COUNT(*), SUM, AVG, ORDER BY, LIMIT).
 */
export function executeSqlQuery(rawQuery: string): SqlExecutionResult {
  const query = rawQuery.trim().replace(/;+\s*$/, "");
  if (!query) {
    return { success: false, error: "Build or type a SQL SELECT query first.", columns: [], rows: [] };
  }

  const pattern =
    /^SELECT\s+(DISTINCT\s+)?(.+?)\s+FROM\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+INNER\s+JOIN\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+ON\s+([a-zA-Z0-9_.]+)\s*=\s*([a-zA-Z0-9_.]+))?(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+([a-zA-Z0-9_.]+))?(?:\s+ORDER\s+BY\s+([a-zA-Z0-9_.]+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i;

  const match = query.match(pattern);
  if (!match) {
    return {
      success: false,
      error: "Syntax check: ensure your query starts with SELECT ... FROM <table> and clauses stay in SQL order (FROM, JOIN, WHERE, GROUP BY, ORDER BY, LIMIT).",
      columns: [],
      rows: [],
    };
  }

  const isDistinct = Boolean(match[1]);
  const selectClause = match[2].trim();
  const baseTableName = match[3].toLowerCase();
  const joinTableName = match[4]?.toLowerCase();
  const joinLeftKey = match[5];
  const joinRightKey = match[6];
  const whereClause = match[7]?.trim();
  const groupByCol = match[8]?.trim();
  const orderCol = match[9]?.trim();
  const orderDir = (match[10] || "ASC").toUpperCase();
  const limitNum = match[11] ? parseInt(match[11], 10) : null;

  const baseTable = SQL_CITY_TABLES[baseTableName];
  if (!baseTable) {
    return { success: false, error: `Unknown table '${baseTableName}'.`, columns: [], rows: [] };
  }

  // Materialize rows with table-qualified & unqualified keys cleanly
  let workingRows: SqlRow[] = baseTable.rows.map((r) => {
    const out: SqlRow = { ...r };
    for (const col of baseTable.columns) {
      out[`${baseTable.name}.${col}`] = r[col];
    }
    return out;
  });

  if (joinTableName && joinLeftKey && joinRightKey) {
    const joinTable = SQL_CITY_TABLES[joinTableName];
    if (!joinTable) {
      return { success: false, error: `Unknown joined table '${joinTableName}'.`, columns: [], rows: [] };
    }
    const joined: SqlRow[] = [];
    for (const leftRow of workingRows) {
      const lv = lookupField(leftRow, joinLeftKey);
      for (const rightRow of joinTable.rows) {
        const rightQual: SqlRow = {};
        for (const col of joinTable.columns) {
          rightQual[`${joinTable.name}.${col}`] = rightRow[col];
          if (!(col in leftRow)) rightQual[col] = rightRow[col];
        }
        const combined = { ...leftRow, ...rightQual };
        const rv = lookupField(combined, joinRightKey);
        if (String(lv) === String(rv)) {
          joined.push(combined);
        }
      }
    }
    workingRows = joined;
  }

  // WHERE filter (supports AND combinations)
  if (whereClause) {
    const andParts = whereClause.split(/\s+AND\s+/i);
    workingRows = workingRows.filter((row) => andParts.every((cond) => evaluateCondition(row, cond)));
  }

  const requestedFields =
    selectClause === "*"
      ? baseTable.columns
      : selectClause.split(",").map((s) => s.trim()).filter(Boolean);

  const hasAgg = requestedFields.some((f) => /^(COUNT|SUM|AVG)\(/i.test(f));

  let resultCols: string[] = [];
  let resultRows: SqlRow[] = [];

  if (groupByCol || hasAgg) {
    const groups = new Map<string, SqlRow[]>();
    if (groupByCol) {
      for (const r of workingRows) {
        const key = String(lookupField(r, groupByCol));
        const list = groups.get(key) || [];
        list.push(r);
        groups.set(key, list);
      }
    } else {
      groups.set("__ALL__", workingRows);
    }

    resultCols = requestedFields;
    for (const [gKey, grpRows] of groups.entries()) {
      const outRow: SqlRow = {};
      for (const field of requestedFields) {
        const aggMatch = field.match(/^(COUNT|SUM|AVG)\((.+)\)$/i);
        if (aggMatch) {
          const fn = aggMatch[1].toUpperCase();
          const arg = aggMatch[2].trim();
          if (fn === "COUNT") {
            outRow[field] = grpRows.length;
          } else {
            const nums = grpRows.map((r) => Number(lookupField(r, arg))).filter((n) => !Number.isNaN(n));
            const total = nums.reduce((a, b) => a + b, 0);
            outRow[field] = fn === "SUM" ? total : nums.length > 0 ? Math.round((total / nums.length) * 10) / 10 : 0;
          }
        } else {
          outRow[field] = groupByCol && gKey !== "__ALL__" ? lookupField(grpRows[0], field) : lookupField(grpRows[0] || {}, field);
        }
      }
      resultRows.push(outRow);
    }
  } else {
    // Verify requested columns exist on table/joined row
    const sampleSource = workingRows[0] || {};
    if (selectClause !== "*") {
      const validSet = new Set(Object.keys(sampleSource).map((k) => k.toLowerCase()));
      // If 0 rows matched filter, check declared table schemas
      if (workingRows.length === 0) {
        for (const c of baseTable.columns) {
          validSet.add(c.toLowerCase());
          validSet.add(`${baseTable.name}.${c}`.toLowerCase());
        }
        if (joinTableName && SQL_CITY_TABLES[joinTableName]) {
          for (const c of SQL_CITY_TABLES[joinTableName].columns) {
            validSet.add(c.toLowerCase());
            validSet.add(`${joinTableName}.${c}`.toLowerCase());
          }
        }
      }
      for (const col of requestedFields) {
        if (!validSet.has(col.toLowerCase())) {
          return { success: false, error: `Unknown column '${col}' in SELECT list.`, columns: [], rows: [] };
        }
      }
    }

    // ORDER BY before projection so unprojected sort keys like coins work smoothly
    if (orderCol) {
      workingRows = [...workingRows].sort((a, b) => {
        const av = lookupField(a, orderCol);
        const bv = lookupField(b, orderCol);
        let cmp = 0;
        if (typeof av === "number" && typeof bv === "number") cmp = av - bv;
        else cmp = String(av).localeCompare(String(bv));
        return orderDir === "DESC" ? -cmp : cmp;
      });
    }

    resultCols = requestedFields;
    resultRows = workingRows.map((r) => {
      const out: SqlRow = {};
      for (const col of resultCols) {
        out[col] = lookupField(r, col);
      }
      return out;
    });

    if (isDistinct) {
      const seen = new Set<string>();
      resultRows = resultRows.filter((row) => {
        const sig = JSON.stringify(resultCols.map((c) => row[c]));
        if (seen.has(sig)) return false;
        seen.add(sig);
        return true;
      });
    }
  }

  if (limitNum !== null) {
    resultRows = resultRows.slice(0, Math.max(0, limitNum));
  }

  return {
    success: true,
    columns: resultCols,
    rows: resultRows,
  };
}
