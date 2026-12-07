import { useRef } from "react";
import { BENCH_Y } from "./materials";
import { CATALOG, GROUPS, entry, layoutScore, type Kind } from "./data";
import { useQuality } from "./quality";
import { useWorkshop } from "./store";

export function Hud() {
  const items = useWorkshop((s) => s.items);
  const selectedId = useWorkshop((s) => s.selectedId);
  const mode = useWorkshop((s) => s.mode);
  const hand = useWorkshop((s) => s.hand);
  const catalogOpen = useWorkshop((s) => s.catalogOpen);
  const quality = useQuality((s) => s.quality);
  const fileRef = useRef<HTMLInputElement>(null);
  const selected = items.find((i) => i.id === selectedId) ?? null;
  const score = layoutScore(items, hand);

  function download() {
    const blob = new Blob([JSON.stringify({ items, hand }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "atelier-elec.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col">
      <header className="pointer-events-auto flex flex-wrap items-center gap-2 border-b border-line bg-bg/90 px-3 py-2 backdrop-blur-sm">
        <div className="mr-auto min-w-0">
          <p className="font-mono text-xs tracking-wide text-accent-2">ATELIER ÉLEC</p>
          <h1 className="text-base font-semibold leading-tight">L’atelier qu’on réagence</h1>
          <p className="text-xs text-muted">
            Ouvert ici, sans installation. Le plan reste dans ce navigateur.
          </p>
        </div>
        <button
          type="button"
          className={tab(mode === "arrange")}
          onClick={() => useWorkshop.getState().setMode("arrange")}
        >
          Agencer
        </button>
        <button
          type="button"
          className={tab(mode === "visit")}
          onClick={() => useWorkshop.getState().setMode("visit")}
        >
          Visiter
        </button>
        <button
          type="button"
          className={tab(quality === "high")}
          onClick={() => useQuality.getState().toggle()}
        >
          {quality === "high" ? "Détail élevé" : "Détail fluide"}
        </button>
        <button
          type="button"
          className="md:hidden rounded-md bg-surface px-3 py-2 text-sm"
          onClick={() => useWorkshop.getState().setCatalogOpen(!catalogOpen)}
        >
          Catalogue
        </button>
        <span className="rounded-md bg-surface px-3 py-2 font-mono text-sm text-accent-2">
          {score.value}/100
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside
          className={`pointer-events-auto m-3 flex w-full max-w-xs flex-col gap-3 overflow-y-auto rounded-xl border border-line bg-surface/95 p-3 md:flex ${catalogOpen ? "absolute inset-x-3 bottom-3 max-h-[70%] flex" : "hidden md:flex"}`}
        >
          <div className="flex gap-2">
            <button
              type="button"
              className="flex-1 rounded-md bg-accent px-2 py-2 text-sm text-bg"
              onClick={() => useWorkshop.getState().applyPreset("ideal")}
            >
              Idéal
            </button>
            <button
              type="button"
              className="flex-1 rounded-md bg-surface-2 px-2 py-2 text-sm"
              onClick={() => useWorkshop.getState().applyPreset("beginner")}
            >
              Débutant
            </button>
            <button
              type="button"
              className="rounded-md bg-surface-2 px-2 py-2 text-sm"
              onClick={() => useWorkshop.getState().applyPreset("empty")}
            >
              Vide
            </button>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className={tab(hand === "right")}
              onClick={() => useWorkshop.getState().setHand("right")}
            >
              Droitier
            </button>
            <button
              type="button"
              className={tab(hand === "left")}
              onClick={() => useWorkshop.getState().setHand("left")}
            >
              Gaucher
            </button>
            <button
              type="button"
              className="rounded-md bg-surface-2 px-2 py-2 text-sm"
              onClick={() => useWorkshop.getState().mirror()}
            >
              Miroir
            </button>
          </div>
          {GROUPS.map((group) => (
            <section key={group}>
              <h2 className="mb-1 font-mono text-xs text-muted">{group}</h2>
              <ul className="flex flex-col gap-1">
                {CATALOG.filter((c) => c.group === group).map((c) => (
                  <li key={c.kind}>
                    <button
                      type="button"
                      className="w-full rounded-md px-2 py-2 text-left hover:bg-surface-2"
                      onClick={() => {
                        useWorkshop.getState().add(c.kind);
                        useWorkshop.getState().setCatalogOpen(false);
                      }}
                    >
                      <span className="block text-sm">{c.label}</span>
                      <span className="block text-xs text-muted">{c.blurb}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </aside>

        <div className="min-w-0 flex-1" />

        <aside className="pointer-events-auto m-3 hidden w-72 flex-col gap-3 overflow-y-auto rounded-xl border border-line bg-surface/95 p-3 md:flex">
          <Score value={score.value} notes={score.notes} />
          {selected ? (
            <Selection id={selected.id} kind={selected.kind} y={selected.position[1]} />
          ) : (
            <p className="text-sm text-muted">
              Cliquez un objet pour le déplacer. Les anneaux au sol partent de la première chaise.
            </p>
          )}
          <div className="mt-auto flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-md bg-surface-2 px-2 py-2 text-sm"
              onClick={() => useWorkshop.getState().undo()}
            >
              Annuler
            </button>
            <button
              type="button"
              className="rounded-md bg-surface-2 px-2 py-2 text-sm"
              onClick={download}
            >
              Exporter
            </button>
            <button
              type="button"
              className="rounded-md bg-surface-2 px-2 py-2 text-sm"
              onClick={() => fileRef.current?.click()}
            >
              Importer
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                file
                  .text()
                  .then((text) => {
                    const data = JSON.parse(text) as { items?: typeof items };
                    if (Array.isArray(data.items)) useWorkshop.getState().replaceAll(data.items);
                  })
                  .catch(() => undefined);
                e.target.value = "";
              }}
            />
          </div>
        </aside>
      </div>

      {mode === "visit" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 flex flex-col items-center gap-2">
          <p className="pointer-events-none rounded-md bg-bg/80 px-3 py-2 text-sm">
            Cliquez dans la vue pour incarner le personnage. ZQSD, flèches ou le joystick pour
            marcher. Souris pour regarder. Échap pour lâcher.
          </p>
          <Joystick />
        </div>
      )}

      {mode === "arrange" && (
        <p className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 rounded-md bg-bg/75 px-3 py-2 text-xs text-muted md:block">
          Souris : tourner · molette : zoom · flèches du gizmo : déplacer · vert = avant-bras ·
          laiton = bras tendu
        </p>
      )}
    </div>
  );
}

function Score({ value, notes }: { value: number; notes: { ok: boolean; text: string }[] }) {
  return (
    <div>
      <p className="font-mono text-xs text-muted">Ergonomie</p>
      <p className="text-2xl font-semibold text-accent-2">{value}</p>
      <ul className="mt-2 flex flex-col gap-1">
        {notes.slice(0, 6).map((n) => (
          <li key={n.text} className={`text-xs ${n.ok ? "text-accent-2" : "text-warn"}`}>
            {n.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Selection({ id, kind, y }: { id: string; kind: Kind; y: number }) {
  const info = entry(kind);
  const gizmo = useWorkshop((s) => s.gizmo);
  const item = useWorkshop((s) => s.items.find((i) => i.id === id));
  if (!item) return null;
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-3">
      <h2 className="text-sm font-semibold">{info.label}</h2>
      <p className="text-xs text-muted">{info.tip}</p>
      <div className="flex gap-2">
        <button
          type="button"
          className={tab(gizmo === "translate")}
          onClick={() => useWorkshop.getState().setGizmo("translate")}
        >
          Déplacer
        </button>
        <button
          type="button"
          className={tab(gizmo === "rotate")}
          onClick={() => useWorkshop.getState().setGizmo("rotate")}
        >
          Tourner
        </button>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="flex-1 rounded-md bg-surface-2 px-2 py-2 text-xs"
          onClick={() =>
            useWorkshop.getState().nudge(id, [item.position[0], BENCH_Y, item.position[2]])
          }
        >
          Sur l’établi
        </button>
        <button
          type="button"
          className="flex-1 rounded-md bg-surface-2 px-2 py-2 text-xs"
          onClick={() => useWorkshop.getState().nudge(id, [item.position[0], 0, item.position[2]])}
        >
          Au sol
        </button>
      </div>
      <p className="font-mono text-xs text-muted">Hauteur {y.toFixed(2)} m</p>
      <div className="flex gap-2">
        <button
          type="button"
          className="flex-1 rounded-md bg-surface-2 px-2 py-2 text-sm"
          onClick={() => useWorkshop.getState().duplicate(id)}
        >
          Dupliquer
        </button>
        <button
          type="button"
          className="flex-1 rounded-md bg-bad/20 px-2 py-2 text-sm text-bad"
          onClick={() => useWorkshop.getState().remove(id)}
        >
          Retirer
        </button>
      </div>
    </div>
  );
}

function Joystick() {
  const pad = useRef<HTMLDivElement>(null);
  function setFrom(clientX: number, clientY: number) {
    const el = pad.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((clientX - r.left) / r.width) * 2 - 1));
    const y = Math.max(-1, Math.min(1, -(((clientY - r.top) / r.height) * 2 - 1)));
    useWorkshop.getState().setJoy({ x, y });
  }
  return (
    <div
      ref={pad}
      className="pointer-events-auto h-28 w-28 touch-none rounded-full border border-line bg-surface/80 md:hidden"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setFrom(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) setFrom(e.clientX, e.clientY);
      }}
      onPointerUp={() => useWorkshop.getState().setJoy({ x: 0, y: 0 })}
      onPointerCancel={() => useWorkshop.getState().setJoy({ x: 0, y: 0 })}
    />
  );
}

function tab(on: boolean) {
  return `rounded-md px-3 py-2 text-sm ${on ? "bg-accent text-bg" : "bg-surface-2 text-fg"}`;
}
