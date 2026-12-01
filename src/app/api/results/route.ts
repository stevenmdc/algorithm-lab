import { rename, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { methods } from "@/features/algorithm-lab/algorithms/registry";
import { pools, quotas, type PoolKind, type SavedGrid } from "@/features/algorithm-lab/algorithms/types";

const file = join(process.cwd(), "data", "results.json");
let pendingWrite = Promise.resolve();

function validPool(values: unknown, pool: PoolKind): values is number[] {
  return (
    Array.isArray(values) &&
    values.length === quotas[pool] &&
    new Set(values).size === values.length &&
    values.every((value) => pools[pool].includes(value))
  );
}

async function readResults(): Promise<SavedGrid[]> {
  const content = await readFile(file, "utf8").catch((error) => {
    if (error.code === "ENOENT") return "[]";
    throw error;
  });
  const results: unknown = JSON.parse(content);
  if (!Array.isArray(results)) throw new Error("Expected a results array");
  return results;
}

export async function GET() {
  try {
    const results = await readResults();
    const grids = results.map((grid) => {
      if (
        typeof grid?.id !== "string" ||
        typeof grid.method !== "string" ||
        typeof grid.generatedAt !== "string" ||
        !Number.isFinite(Date.parse(grid.generatedAt)) ||
        !validPool(grid.numbers, "numbers") ||
        !validPool(grid.stars, "stars")
      ) {
        throw new Error("Invalid saved grid");
      }
      const { id, generatedAt, method, numbers, stars } = grid;
      return { id, generatedAt, method, numbers, stars };
    });
    grids.sort((a, b) => Date.parse(b.generatedAt) - Date.parse(a.generatedAt));

    return Response.json(grids, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not read EuroMillions results", error);
    return new Response(null, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return new Response(null, { status: 415 });
  }
  const data = await request.json().catch(() => null);
  if (
    typeof data?.id !== "string" ||
    !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(data.id) ||
    !methods.some((method) => method.id === data.method) ||
    !validPool(data.numbers, "numbers") ||
    !validPool(data.stars, "stars")
  ) {
    return new Response(null, { status: 400 });
  }

  const { id, method, numbers, stars } = data;
  const generatedAt = new Date().toISOString();
  const save = pendingWrite.then(async () => {
    const results = await readResults();
    if (results.some((result) => result?.id === id)) return;

    results.push({ id, generatedAt, method, numbers, stars });
    const temporaryFile = `${file}.${id}.tmp`;
    try {
      await writeFile(temporaryFile, `${JSON.stringify(results, null, 2)}\n`);
      await rename(temporaryFile, file);
    } finally {
      await rm(temporaryFile, { force: true });
    }
  });
  pendingWrite = save.catch(() => {});
  try {
    await save;
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Could not save EuroMillions result", error);
    return new Response(null, { status: 500 });
  }
}
