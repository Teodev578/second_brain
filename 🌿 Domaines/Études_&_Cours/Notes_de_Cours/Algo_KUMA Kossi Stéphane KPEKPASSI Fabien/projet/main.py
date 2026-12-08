"""Lanceur interactif et visuel en console pour les annexes A.1 à A.11."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from visu import ui
from visu.demos_listes import demo_a1, demo_a2, demo_a3, demo_a4
from visu.demos_piles_files import demo_a5, demo_a6, demo_a7
from visu.demos_tas_hachage import demo_a8, demo_a9, demo_a10, demo_a11

DEMOS = [
    ("1", "A.1", "Listes chaînées avancées", "Cache LRU · Contacts Mobile Money (capacité = 3)", demo_a1),
    ("2", "A.2", "Listes chaînées avancées", "Liste circulaire · Tour de tontine", demo_a2),
    ("3", "A.3", "Listes chaînées avancées", "Liste à sauts (Skip List) · Figure 2 & O(log n)", demo_a3),
    ("4", "A.4", "Listes chaînées avancées", "Liste déroulée (Unrolled) · Minibus & découpage", demo_a4),
    ("5", "A.5", "Piles et files optimisées", "Buffer circulaire · Salle d'attente (Figure 4)", demo_a5),
    ("6", "A.6", "Piles et files optimisées", "Deque monotone · Prix du maïs (fenêtre k = 3)", demo_a6),
    ("7", "A.7", "Piles et files optimisées", "Pile min O(1) & File à deux piles (Figure 5)", demo_a7),
    ("8", "A.8", "Tas et files de priorité", "Tas binaire (Max-Heap) · Urgences, Heapify, Heapsort", demo_a8),
    ("9", "A.9", "Tas et files de priorité", "Dijkstra avec Min-Heap · Réseau routier Togo", demo_a9),
    ("10", "A.10", "Tables de hachage", "Chaînage, sondage linéaire & Tombstone (Figure 7)", demo_a10),
    ("11", "A.11", "Tables de hachage", "Annuaire dict, doublons set & Rehashing dynamique", demo_a11),
]

DEMO_MAP = {item[0]: item for item in DEMOS}
MODES = ("step", "auto", "fast")


def _print_menu(mode: str) -> None:
    p = ui.PAL
    if mode in ("step", "auto") and sys.stdout.isatty():
        sys.stdout.write("\x1b[2J\x1b[H")
        sys.stdout.flush()

    lines: list[str] = [
        p.wrap("ALGORITHMIQUE AVANCÉE (M1021) · ANNEXES VISUELLES A.1 À A.11", p.BOLD, p.CYAN),
        p.wrap("Mode actif : ", p.DIM) + p.wrap(mode, p.YELLOW, p.BOLD),
        "",
    ]

    last_cat = None
    for num, code, cat, desc, _ in DEMOS:
        if cat != last_cat:
            if last_cat is not None:
                lines.append("")
            lines.append(p.wrap(f"── {cat}", p.BOLD, p.MAGENTA))
            last_cat = cat
        lines.append(f"  {p.wrap(f'{num:>2}', p.GREEN, p.BOLD)} · {p.wrap(f'{code:<4}', p.CYAN)} {desc}")

    lines.extend([
        "",
        p.wrap("Actions :", p.BOLD),
        f"  {p.wrap('1-11', p.GREEN, p.BOLD)} Lancer une démo   "
        f"{p.wrap('a', p.GREEN, p.BOLD)} Tout enchaîner   "
        f"{p.wrap('m', p.GREEN, p.BOLD)} Changer mode ({'/'.join(MODES)})   "
        f"{p.wrap('q', p.GREEN, p.BOLD)} Quitter",
    ])
    print(ui.panel("Exposé · Structures de données avancées", lines, color=p.CYAN, min_width=76, pal=p))


def _run_demo(num: str, stepper: ui.Stepper) -> None:
    _, _, _, _, fn = DEMO_MAP[num]
    stepper.reset_mode()
    try:
        fn(stepper)
    except ui.ReturnToMenu:
        return


def _interactive_loop(stepper: ui.Stepper) -> None:
    mode_idx = MODES.index(stepper.initial_mode)
    while True:
        _print_menu(stepper.initial_mode)
        try:
            choice = input(ui.PAL.wrap("\nChoix > ", ui.PAL.BOLD)).strip().lower()
        except EOFError:
            break

        if choice == "q":
            break
        if choice == "m":
            mode_idx = (mode_idx + 1) % len(MODES)
            stepper.initial_mode = MODES[mode_idx]
            stepper.mode = stepper.initial_mode
            continue
        if choice == "a":
            for num, _, _, _, _ in DEMOS:
                _run_demo(num, stepper)
            continue
        if choice in DEMO_MAP:
            _run_demo(choice, stepper)
            if stepper.initial_mode == "step" and sys.stdin.isatty():
                try:
                    input(ui.PAL.wrap("\n[Fin de la démo · Entrée pour revenir au menu] ", ui.PAL.DIM))
                except EOFError:
                    break
        else:
            print(ui.PAL.wrap(f"Choix inconnu : {choice}", ui.PAL.RED))


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Visualisation interactive en console des annexes A.1 à A.11."
    )
    parser.add_argument(
        "-d",
        "--demo",
        choices=[*[str(i) for i in range(1, 12)], "all"],
        help="Numéro de la démo à lancer (1 à 11) ou 'all'. Sans option : menu interactif.",
    )
    parser.add_argument(
        "-m",
        "--mode",
        choices=list(MODES),
        default="step",
        help="Mode d'avancement : step (Entrée), auto (temporisé), fast (tout afficher).",
    )
    parser.add_argument(
        "--delay",
        type=float,
        default=0.9,
        help="Délai en secondes entre étapes pour le mode auto (défaut : 0.9).",
    )
    parser.add_argument(
        "--no-color",
        action="store_true",
        help="Désactive les séquences couleurs ANSI.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    ui.set_color(ui.should_use_color(args.no_color))
    stepper = ui.Stepper(mode=args.mode, delay=args.delay)

    try:
        if args.demo == "all":
            for num, _, _, _, _ in DEMOS:
                _run_demo(num, stepper)
        elif args.demo:
            _run_demo(args.demo, stepper)
        else:
            _interactive_loop(stepper)
    except KeyboardInterrupt:
        print()
        return 0
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
