import { useRef, useState } from "react";
import { LayoutGrid, Orbit, PersonStanding } from "lucide-react";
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
  const [scoreOpen, setScoreOpen] = useState(false);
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

  function importFile(file: File) {
    file
      .text()
      .then((text) => {
        const data = JSON.parse(text) as { items?: typeof items };
        if (Array.isArray(data.items)) useWorkshop.getState().replaceAll(data.items);
      })
      .catch(() => undefined);
  }

  return (
    <div className="pointer-events-none absolute inset-0">
      <header className="pointer-events-auto flex flex-wrap items-center gap-2 px-3 py-2">
        <div className="mr-auto min-w-0 rounded-xl border border-line/80 bg-bg/75 px-3 py-1.5 shadow-lg backdrop-blur-md">
          <p className="font-mono text-[11px] tracking-[0.18em] text-accent">ATELIER ÉLEC</p>
          <h1 className="text-sm font-semibold leading-tight">L’atelier qu’on réagence</h1>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line/80 bg-bg/75 p-1 shadow-lg backdrop-blur-md">
          <button
            type="button"
            className={tab(mode === "arrange")}
            onClick={() => useWorkshop.getState().setMode("arrange")}
          >
            <LayoutGrid className="size-3.5" aria-hidden="true" />
            Agencer
          </button>
          <button
            type="button"
            className={tab(mode === "cinema")}
            onClick={() => useWorkshop.getState().setMode("cinema")}
          >
            <Orbit className="size-3.5" aria-hidden="true" />
            Regarder
          </button>
          <button
            type="button"
            className={tab(mode === "visit")}
            onClick={() => useWorkshop.getState().setMode("visit")}
          >
            <PersonStanding className="size-3.5" aria-hidden="true" />
            Visiter
          </button>
          <button
            type="button"
            className={tab(quality === "high")}
            onClick={() => useQuality.getState().toggle()}
          >
            <span className="hidden sm:inline">
              {quality === "high" ? "Détail élevé" : "Détail fluide"}
            </span>
            <span className="sm:hidden">{quality === "high" ? "Élevé" : "Fluide"}</span>
          </button>
          <button
            type="button"
            className={tab(catalogOpen)}
            onClick={() => useWorkshop.getState().setCatalogOpen(!catalogOpen)}
          >
            Catalogue
          </button>
          <button
            type="button"
            className="rounded-md bg-surface px-2.5 py-2 font-mono text-sm text-accent"
            onClick={() => setScoreOpen((v) => !v)}
          >
            {score.value}
          </button>
        </div>
      </header>

      {catalogOpen && (
        <button
          type="button"
          className="pointer-events-auto absolute inset-0 z-20 bg-black/40"
          aria-label="Fermer le catalogue"
          onClick={() => useWorkshop.getState().setCatalogOpen(false)}
        />
      )}

      <aside
        className={`pointer-events-auto absolute bottom-3 left-3 top-[4.6rem] z-30 flex w-[min(22rem,calc(100%-1.5rem))] flex-col gap-3 overflow-y-auto rounded-xl border border-line bg-surface/95 p-3 shadow-2xl backdrop-blur-md ${catalogOpen ? "flex" : "hidden"}`}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs tracking-wide text-muted">CATALOGUE</h2>
          <button
            type="button"
            className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-2"
            onClick={() => useWorkshop.getState().setCatalogOpen(false)}
          >
            Fermer
          </button>
        </div>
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
            <h3 className="mb-1 font-mono text-xs text-muted">{group}</h3>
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

      {scoreOpen && (
        <aside className="pointer-events-auto absolute right-3 top-[4.6rem] z-30 w-[min(20rem,calc(100%-1.5rem))] rounded-xl border border-line bg-surface/95 p-3 shadow-2xl backdrop-blur-md">
          <Score value={score.value} notes={score.notes} />
        </aside>
      )}

      {selected ? (
        <Selection id={selected.id} kind={selected.kind} y={selected.position[1]} mode={mode} />
      ) : (
        <div className="pointer-events-auto absolute bottom-3 left-3 z-10 flex flex-wrap gap-2">
          <FileActions onDownload={download} onImport={() => fileRef.current?.click()} />
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) importFile(file);
          e.target.value = "";
        }}
      />

      {mode === "visit" && (
        <>
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2">
            <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-fg/80" />
            <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-fg/80" />
          </div>
          <p className="pointer-events-none absolute left-1/2 top-[10rem] z-10 w-max max-w-[min(28rem,calc(100%-1.5rem))] md:top-[4.6rem] -translate-x-1/2 rounded-md bg-bg/70 px-3 py-1.5 text-center text-xs text-fg/90">
            ZQSD, flèches ou joystick pour marcher · souris ou doigt pour regarder · clic pour ouvrir une fiche · V : vue extérieure · Échap : lâcher la souris
          </p>
          <Joystick />
        </>
      )}

      {mode === "cinema" && (
        <p className="pointer-events-none absolute left-1/2 top-[10rem] z-10 w-max max-w-[min(28rem,calc(100%-1.5rem))] md:top-[4.6rem] -translate-x-1/2 rounded-md bg-bg/70 px-3 py-1.5 text-center text-xs text-fg/90">
          La caméra tourne autour du poste. Cliquez un objet pour lire sa fiche.
        </p>
      )}

      {mode === "arrange" && (
        <p className="pointer-events-none absolute bottom-4 left-1/2 z-10 hidden max-w-2xl -translate-x-1/2 rounded-md bg-bg/70 px-3 py-1.5 text-center text-xs text-muted md:block">
          Glissez pour tourner · molette pour zoomer · survol pour le nom · clic puis gizmo pour
          déplacer
        </p>
      )}
    </div>
  );
}

function FileActions({ onDownload, onImport }: { onDownload: () => void; onImport: () => void }) {
  return (
    <>
      <button
        type="button"
        className="rounded-md bg-bg/80 px-2 py-2 text-sm backdrop-blur-md"
        onClick={() => useWorkshop.getState().undo()}
      >
        Annuler
      </button>
      <button
        type="button"
        className="rounded-md bg-bg/80 px-2 py-2 text-sm backdrop-blur-md"
        onClick={onDownload}
      >
        Exporter
      </button>
      <button
        type="button"
        className="rounded-md bg-bg/80 px-2 py-2 text-sm backdrop-blur-md"
        onClick={onImport}
      >
        Importer
      </button>
    </>
  );
}

function Score({ value, notes }: { value: number; notes: { ok: boolean; text: string }[] }) {
  return (
    <div>
      <p className="font-mono text-xs text-muted">Ergonomie</p>
      <p className="text-2xl font-semibold text-accent">{value}</p>
      <ul className="mt-2 flex flex-col gap-1">
        {notes.map((n) => (
          <li key={n.text} className={`text-xs ${n.ok ? "text-accent" : "text-warn"}`}>
            {n.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Selection({ id, kind, y, mode }: { id: string; kind: Kind; y: number; mode: string }) {
  const info = entry(kind);
  const gizmo = useWorkshop((s) => s.gizmo);
  const item = useWorkshop((s) => s.items.find((i) => i.id === id));
  const fileRef = useRef<HTMLInputElement>(null);
  if (!item) return null;
  return (
    <div
      className={`pointer-events-auto absolute left-3 z-20 w-[min(22rem,calc(100%-6.5rem))] rounded-xl border border-line bg-surface/95 p-3 shadow-2xl backdrop-blur-md ${mode === "visit" ? "bottom-36 md:bottom-4" : "bottom-14 md:bottom-4"}`}
    >
      <p className="font-mono text-[11px] tracking-wide text-accent">FICHE</p>
      <h2 className="text-sm font-semibold">{info.label}</h2>
      <p className="mt-1 text-xs text-muted">{info.tip}</p>
      {mode === "arrange" && (
        <>
          <div className="mt-2 flex gap-2">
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
          <div className="mt-2 flex gap-2">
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
              onClick={() =>
                useWorkshop.getState().nudge(id, [item.position[0], 0, item.position[2]])
              }
            >
              Au sol
            </button>
          </div>
        </>
      )}
      <p className="mt-2 font-mono text-xs text-muted">Hauteur {y.toFixed(2)} m</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {mode === "arrange" && (
          <>
            <button
              type="button"
              className="rounded-md bg-surface-2 px-2 py-2 text-sm"
              onClick={() => useWorkshop.getState().duplicate(id)}
            >
              Dupliquer
            </button>
            <button
              type="button"
              className="rounded-md bg-bad/20 px-2 py-2 text-sm text-bad"
              onClick={() => useWorkshop.getState().remove(id)}
            >
              Retirer
            </button>
          </>
        )}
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
          onClick={() => {
            const items = useWorkshop.getState().items;
            const hand = useWorkshop.getState().hand;
            const blob = new Blob([JSON.stringify({ items, hand }, null, 2)], {
              type: "application/json",
            });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "atelier-elec.json";
            a.click();
            URL.revokeObjectURL(a.href);
          }}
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
                const data = JSON.parse(text) as {
                  items?: ReturnType<typeof useWorkshop.getState>["items"];
                };
                if (Array.isArray(data.items)) useWorkshop.getState().replaceAll(data.items);
              })
              .catch(() => undefined);
            e.target.value = "";
          }}
        />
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
      className="pointer-events-auto absolute bottom-4 right-4 z-20 h-28 w-28 touch-none rounded-full border border-line bg-surface/80 md:hidden"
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
  return `inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm ${on ? "bg-accent text-bg" : "bg-transparent text-fg hover:bg-surface-2"}`;
}
