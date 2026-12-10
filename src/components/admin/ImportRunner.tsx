"use client";
import { useState } from "react";
import Link from "next/link";
import { importCatalogProduct, removeImportedDrafts, finishImport, type ImportResult } from "@/app/admin/import-actions";

type Item = { sku: string; name: string; category: string; colours: number; images: number; imported: boolean };
type Row = Item & { state: "waiting" | "running" | "created" | "skipped" | "error"; message?: string };

export default function ImportRunner({ items }: { items: Item[] }) {
  const [rows, setRows] = useState<Row[]>(items.map((i) => ({ ...i, state: i.imported ? "skipped" : "waiting" })));
  const [running, setRunning] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const set = (sku: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.sku === sku ? { ...r, ...patch } : r)));
  const counts = rows.reduce<Record<string, number>>((a, r) => ({ ...a, [r.state]: (a[r.state] ?? 0) + 1 }), {});
  const todo = rows.filter((r) => r.state === "waiting" || r.state === "error");

  async function start() {
    setRunning(true);
    setNote(null);
    for (const r of todo) {
      set(r.sku, { state: "running", message: undefined });
      let res: ImportResult;
      try {
        res = await importCatalogProduct(r.sku);
      } catch (e) {
        res = { sku: r.sku, status: "error", message: (e as Error).message };
      }
      set(r.sku, { state: res.status, message: res.message });
    }
    await finishImport();
    setRunning(false);
    setNote("Import finished. Open Products to add prices and switch products on.");
  }

  async function undo() {
    if (!confirm("Remove every imported product that is still a hidden draft and has no orders?")) return;
    setRunning(true);
    const { removed } = await removeImportedDrafts();
    setRows((rs) => rs.map((r) => ({ ...r, state: "waiting", message: undefined })));
    setRunning(false);
    setNote(`${removed} draft products removed.`);
  }

  const done = (counts.created ?? 0) + (counts.skipped ?? 0);
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <button type="button" className="btn-primary" onClick={start} disabled={running || todo.length === 0}>
          {running ? "Importing…" : todo.length === 0 ? "All imported" : `Import ${todo.length} products`}
        </button>
        <Link href="/admin/products" className="btn-outline">Go to Products</Link>
        <button type="button" className="ml-auto text-sm text-danger underline disabled:opacity-50" onClick={undo} disabled={running}>
          Remove imported drafts
        </button>
        <div className="w-full">
          <div className="h-2 overflow-hidden rounded-full bg-line">
            <div className="h-full bg-gold transition-all" style={{ width: `${(done / rows.length) * 100}%` }} />
          </div>
          <p className="mt-2 text-sm text-muted">
            {done} of {rows.length} done{counts.error ? ` · ${counts.error} failed (press Import again to retry)` : ""}
          </p>
        </div>
        {note && <p className="w-full text-sm font-medium text-plum">{note}</p>}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm [&_td]:px-4 [&_td]:py-2 [&_th]:px-4 [&_th]:py-3 [&_th]:text-xs [&_th]:uppercase [&_th]:text-muted">
          <thead className="border-b border-line">
            <tr><th>SKU</th><th>Product</th><th>Category</th><th>Colours</th><th>Photos</th><th>Status</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.sku} className="border-b border-line/60 last:border-0">
                <td className="font-mono text-xs whitespace-nowrap">{r.sku}</td>
                <td>{r.name}</td>
                <td className="text-muted">{r.category}</td>
                <td>{r.colours}</td>
                <td>{r.images}</td>
                <td>
                  <span className={r.state === "created" || r.state === "skipped" ? "text-success" : r.state === "error" ? "text-danger" : r.state === "running" ? "text-plum" : "text-muted"}>
                    {r.state === "created" ? "Imported" : r.state === "skipped" ? "Imported" : r.state === "running" ? "Uploading…" : r.state === "error" ? `Failed: ${r.message ?? ""}` : "Waiting"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
