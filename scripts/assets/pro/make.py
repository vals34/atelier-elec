"""blender -b --python scripts/assets/pro/make.py -- [--preview DOSSIER] [modèle ...]"""
import importlib, os, sys, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
fast = "--fast" in args
if fast: args.remove("--fast")
prev = args.pop(args.index("--preview") + 1) if "--preview" in args else None
if prev: args.remove("--preview")
ALL = {}
for m in ("instruments", "furniture", "bench", "computer", "room"):
    if os.path.exists(os.path.join(kit.HERE, m + ".py")): ALL.update(importlib.import_module(m).ALL)
AO = {"deskL": 1024, "drawers": 1024, "shelf": 1024, "chair": 1024, "pegTools": 1024, "pcb": 512, "decor": 2048, "flux": 256, "pump": 256, "wick": 256, "ipa": 256, "spool": 256, "glasses": 256, "logic": 256, "railLight": 128}; bad = []
for k in args or ALL:
    try:
        kit.build(k, ALL[k], 0 if fast else AO.get(k, 512), floor=k not in ("pegTools", "decor", "railLight"), export=not fast)
        if prev: kit.render(os.path.join(prev, k + ".png"), size=(620, 460), samples=8 if fast else 12, direction=(-.55, .45, 1) if k in ("solder",) else (.55, .42, 1))
    except Exception: traceback.print_exc(); bad.append(k)
if bad: print("ÉCHECS", bad); sys.exit(1)
