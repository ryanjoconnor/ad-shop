"""Ad Shop README graphics."""
import pathlib
import sys
from kit import *  # noqa: F403

OUT = sys.argv[1] if len(sys.argv) > 1 else str(pathlib.Path(__file__).resolve().parent.parent / "assets")
CARD = NAVY  # the site's Ad Shop card


def agent_head(cx, cy, s, *, line, eye, sw=2):
    """The brand's agent-head robot, drawn in line: a rounded head, white eyes, one antenna."""
    w, h = 92 * s, 78 * s
    x, y = cx - w / 2, cy - h / 2
    return (f"<line x1='{cx}' y1='{y}' x2='{cx}' y2='{y - 16 * s}' stroke='{line}' stroke-width='{sw}' stroke-linecap='round'/>"
            f"<circle cx='{cx}' cy='{y - 20 * s}' r='{4.5 * s}' fill='{line}'/>"
            f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='{20 * s}' fill='none' stroke='{line}' stroke-width='{sw}'/>"
            f"<circle cx='{cx - 18 * s}' cy='{cy + 2 * s}' r='{7.5 * s}' fill='{eye}'/>"
            f"<circle cx='{cx + 18 * s}' cy='{cy + 2 * s}' r='{7.5 * s}' fill='{eye}'/>")


def marker(cx, cy, n, cls=""):
    c = f" class='{cls}'" if cls else ""
    return (f"<g{c}><circle cx='{cx}' cy='{cy}' r='11' fill='{RED}'/>"
            + text(cx, cy + 4.5, str(n), size=12, weight=700, fill=PAPER, anchor="middle") + "</g>")


def hero():
    """An ad drawn as a specification: a LinkedIn post in line, with the rules it must pass numbered on it."""
    p = PAPER
    pops = "".join(f".p{i}{{animation-delay:{0.5 + i * 0.42:.2f}s}}" for i in range(1, 7))
    css = (".pop{opacity:0;animation:pop .6s cubic-bezier(.16,1,.3,1) forwards}"
           "@keyframes pop{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}" + pops)
    b = []
    # the post, in line
    x0, y0, w, h = 684, 84, 316, 438
    b.append(f"<rect x='{x0}' y='{y0}' width='{w}' height='{h}' rx='14' fill='{p}' fill-opacity='.05' stroke='{p}' stroke-opacity='.55' stroke-width='1.5'/>")
    b.append(f"<circle cx='{x0+28}' cy='{y0+32}' r='14' fill='{p}' fill-opacity='.14' stroke='{p}' stroke-opacity='.6' stroke-width='1.5'/>")
    b.append(text(x0 + 50, y0 + 29, "Superintelligent", size=13.5, weight=600, fill=p, opacity=.9))
    b.append(text(x0 + 50, y0 + 46, "Promoted", size=11.5, weight=500, fill=p, opacity=.5))
    b.append(f"<rect x='{x0+w-74}' y='{y0+20}' width='60' height='22' rx='11' fill='{RED}'/>")
    b.append(text(x0 + w - 44, y0 + 35.5, "DRAFT", size=10.5, weight=700, fill=p, anchor="middle", ls=1.2))
    # intro text
    b.append(f"<rect x='{x0+14}' y='{y0+66}' width='272' height='7' rx='3.5' fill='{p}' fill-opacity='.42'/>")
    b.append(f"<rect x='{x0+14}' y='{y0+82}' width='196' height='7' rx='3.5' fill='{p}' fill-opacity='.42'/>")
    # the picture
    px, py, ps = x0 + 12, y0 + 102, w - 24
    b.append(f"<rect x='{px}' y='{py}' width='{ps}' height='{ps}' rx='6' fill='{p}' fill-opacity='.08' stroke='{p}' stroke-opacity='.35'/>")
    b.append(f"<rect x='{px+16}' y='{py+16}' width='{ps-32}' height='{ps-32}' rx='4' fill='none' stroke='{p}' stroke-opacity='.38' stroke-dasharray='4 5'/>")
    b.append(f"<rect x='{px+30}' y='{py+38}' width='192' height='15' rx='4' fill='{p}' fill-opacity='.85'/>")
    b.append(f"<rect x='{px+30}' y='{py+62}' width='132' height='15' rx='4' fill='{p}' fill-opacity='.85'/>")
    b.append(agent_head(px + ps / 2 + 46, py + ps - 92, 0.9, line=p, eye=p))
    # headline and button under the picture
    b.append(f"<rect x='{x0+14}' y='{py+ps+18}' width='168' height='9' rx='4.5' fill='{p}' fill-opacity='.6'/>")
    b.append(f"<rect x='{x0+w-92}' y='{py+ps+10}' width='78' height='24' rx='12' fill='none' stroke='{p}' stroke-opacity='.7' stroke-width='1.5'/>")
    b.append(text(x0 + w - 53, py + ps + 26, "Learn more", size=11, weight=600, fill=p, anchor="middle", opacity=.85))
    # the size, as a dimension line
    dy = y0 + h + 22
    b.append(f"<path d='M{px} {dy-6} V{dy+6} M{px} {dy} H{px+ps} M{px+ps} {dy-6} V{dy+6}' stroke='{p}' stroke-opacity='.4' stroke-width='1.2' fill='none'/>")
    b.append(f"<rect x='{px+ps/2-58}' y='{dy-9}' width='116' height='18' fill='{CARD}'/>")
    b.append(text(px + ps / 2, dy + 4.5, "1080 × 1080 px", size=12.5, weight=600, fill=p, anchor="middle", opacity=.55, ls=.6))
    # numbered rules: on the post, and as a list
    marks = [(x0, y0 + 74), (px + 230, py + 46), (x0, py + ps + 22), (px + 16, py + ps - 16), (px + ps, py), (x0 + w - 84, y0 + 31)]
    notes = [["The hook fits before", "LinkedIn’s “see more”"],
             ["Every claim is a line", "from the landing page"],
             ["No price where the", "reader decides to read on"],
             ["Words kept clear of", "LinkedIn’s own buttons"],
             ["Approved as these", "exact files, by hash"],
             ["A draft until my yes", "is recorded"]]
    for i, ((mx, my), rows) in enumerate(zip(marks, notes), start=1):
        b.append(marker(mx, my, i, cls=f"pop p{i} anim"))
        ny = 112 + (i - 1) * 68
        b.append(f"<g class='pop p{i} anim'>" + marker(1046, ny - 5, i)
                 + lines(1066, ny, rows, size=15, lh=20, weight=500, fill=p, opacity=.88) + "</g>")
    return agent_hero(card=CARD, eyebrow_fill=RED, label="PAID ADS", name="Ad Shop",
                      subtitle=["An ad agency run by agents,", "with me as the client."], numeral="03",
                      right="<g transform='translate(-24 0)'>" + "\n".join(b) + "</g>", css=css,
                      title="Ad Shop: an ad agency run by agents, with me as the client.",
                      desc="A LinkedIn ad drawn as a specification, with six rules numbered on it: the hook fits before see more; every claim is a line from the landing page; no price where the reader decides to read on; words kept clear of LinkedIn's buttons; approved as these exact files, by hash; and a draft until my yes is recorded.")


def stats(theme):
    return stat_strip(theme, [
        ("6", None, ["stages, from the brief", "to the live campaign"]),
        ("21", None, ["ad texts approved", "and locked so far"]),
        ("26", None, ["rules, each from", "a real failure"]),
        ("292", None, ["tests, required", "before every merge"]),
        ("112", None, ["pull requests", "in 17 days"]),
    ], title="Ad Shop at a glance",
        desc="6 stages, from the brief to the live campaign. 21 ad texts approved and locked so far. 26 rules, each from a real failure. 292 tests, required before every merge. 112 pull requests in 17 days.")


STAGES = [
    ("01", "Message", "Strategist", ["One angle per ad,", "checked against", "every lesson of", "the training"], ["I approve", "the angles"]),
    ("02", "Copy", "Copywriter", ["Many ads per angle,", "each scored blind", "by three reviewers"], ["I approve", "the words"]),
    ("03", "Art direction", "Art director", ["A look for each ad,", "pictures drawn", "under a $5 cap"], ["I pick", "the look"]),
    ("04", "Production", "Producer", ["Every LinkedIn size", "rendered, checked", "and fingerprinted"], ["Checked by", "script only"]),
    ("05", "Review", "Reviewer", ["Facts and prices", "checked again, then", "a reviewer who", "did not make it"], ["I approve the", "exact files"]),
    ("06", "Launch", "Media buyer", ["Built on LinkedIn", "as drafts, live", "only on my", "written yes"], ["I say go,", "in writing"]),
]


def stage_sequence(cols, cw, cy, ch, gy, loop_d, loop_len):
    """Each stage lights in turn, its gate checks, the rail draws on; then the results loop back."""
    T = 16.0
    off_at, off_end = 14.4, 15.0
    k = lambda sec: f"{sec / T:.4f}"
    anim = lambda attr, values, times: (f"<animate attributeName='{attr}' dur='{T}s' repeatCount='indefinite' "
                                        f"values='{values}' keyTimes='{';'.join(times)}'/>")
    on_off = lambda s0, ramp: anim("opacity", "0;0;1;1;0;0", ["0", k(s0), k(s0 + ramp), k(off_at), k(off_end), "1"])
    out = ["<g class='lit'>"]
    s = 0.4
    for i, (num, *_rest) in enumerate(STAGES):
        x = cols[i]
        gx = x + cw / 2
        out.append(f"<rect x='{x}' y='{cy}' width='{cw}' height='{ch}' rx='16' fill='none' stroke='{RED}' stroke-width='2.5' opacity='0'>"
                   + on_off(s, .25) + "</rect>")
        out.append(f"<text x='{x+18}' y='{cy+34}' font-size='14' font-weight='700' fill='{RED}' letter-spacing='1.6' opacity='0'>{num}"
                   + on_off(s, .25) + "</text>")
        g0 = s + 0.55
        human = num != "04"
        out.append(f"<line x1='{gx}' y1='{cy+ch}' x2='{gx}' y2='{gy-16}' stroke='{RED}' stroke-width='2.5' opacity='0'>" + on_off(g0 - .2, .15) + "</line>")
        if human:
            out.append(f"<g opacity='0'>{check_icon(gx, gy, 16, ring=RED, tick=PAPER)}" + on_off(g0, .2) + "</g>")
            out.append(f"<circle cx='{gx}' cy='{gy}' r='16' fill='none' stroke='{RED}' stroke-width='2' opacity='0'>"
                       + anim("r", "16;16;30;30", ["0", k(g0), k(g0 + .7), "1"])
                       + anim("opacity", "0;0;.7;0;0", ["0", k(g0), k(g0 + .05), k(g0 + .7), "1"]) + "</circle>")
        else:
            out.append(f"<circle cx='{gx}' cy='{gy}' r='16' fill='none' stroke='{RED}' stroke-width='2.5' opacity='0'>" + on_off(g0, .2) + "</circle>")
        dwell = 1.9 if num == "06" else 0.9
        if i < len(STAGES) - 1:
            x1, x2 = gx + 17, cols[i + 1] + cw / 2 - 17
            L = x2 - x1
            c0 = g0 + dwell - 0.5
            out.append(f"<line x1='{x1}' y1='{gy}' x2='{x2}' y2='{gy}' stroke='{RED}' stroke-width='2.5' "
                       f"stroke-dasharray='{L:.0f} {L:.0f}' stroke-dashoffset='{L:.0f}' opacity='0'>"
                       + anim("stroke-dashoffset", f"{L:.0f};{L:.0f};0;0", ["0", k(c0), k(c0 + .45), "1"])
                       + on_off(c0, .01) + "</line>")
            s = c0 + .45
        else:
            c0 = g0 + dwell
            out.append(f"<path d='{loop_d}' fill='none' stroke='{RED}' stroke-width='2.5' "
                       f"stroke-dasharray='{loop_len:.0f} {loop_len:.0f}' stroke-dashoffset='{loop_len:.0f}' opacity='0'>"
                       + anim("stroke-dashoffset", f"{loop_len:.0f};{loop_len:.0f};0;0", ["0", k(c0), k(c0 + 1.6), "1"])
                       + on_off(c0, .01) + "</path>")
    out.append("</g>")
    return "\n".join(out)


def stages(theme):
    t = THEMES[theme]
    W, H = 1200, 650
    ink = t["ink"]
    cw, gap = 165, 16
    cols = [64 + i * (cw + gap) for i in range(6)]
    cy, ch = 166, 218
    gy = 424
    b = []
    b.append(text(64, 64, "HOW AN AD GETS MADE", size=15, weight=700, fill=RED, ls=2.4))
    b.append(f"<text x='62' y='114' font-size='38' font-weight='600' fill='{ink}' letter-spacing='-1'>Six stages."
             f"<tspan fill='{t['muted']}'> Nothing goes live without my sign-off.</tspan></text>")
    # the rail the gates sit on
    b.append(f"<line x1='{cols[0]+cw/2}' y1='{gy}' x2='{cols[5]+cw/2}' y2='{gy}' stroke='{ink}' stroke-opacity='.22' stroke-width='2'/>")
    for i, (num, name, role, body, gate) in enumerate(STAGES):
        x = cols[i]
        gx = x + cw / 2
        b.append(f"<rect x='{x}' y='{cy}' width='{cw}' height='{ch}' rx='16' fill='{t['panel']}' stroke='{ink}' stroke-opacity='.12'/>")
        b.append(text(x + 18, cy + 34, num, size=14, weight=700, fill=t["muted"], ls=1.6))
        b.append(text(x + 18, cy + 66, name, size=19, weight=600, fill=ink, ls=-.2))
        b.append(text(x + 18, cy + 89, role, size=14, weight=500, fill=t["muted"]))
        b.append(f"<line x1='{x+18}' y1='{cy+106}' x2='{x+cw-18}' y2='{cy+106}' stroke='{ink}' stroke-opacity='.10'/>")
        b.append(lines(x + 18, cy + 132, body, size=14.5, lh=20, weight=500, fill=t["soft"]))
        b.append(f"<line x1='{gx}' y1='{cy+ch}' x2='{gx}' y2='{gy-16}' stroke='{ink}' stroke-opacity='.22' stroke-width='2'/>")
        if num == "04":
            b.append(f"<circle cx='{gx}' cy='{gy}' r='15' fill='{t['bg']}' stroke='{ink}' stroke-opacity='.45' stroke-width='2' stroke-dasharray='3 3.5'/>")
        else:
            b.append(f"<circle cx='{gx}' cy='{gy}' r='15' fill='{t['bg']}' stroke='{ink}' stroke-width='2'/>")
            b.append(f"<path d='M{gx-6} {gy} L{gx-1.5} {gy+5} L{gx+6.5} {gy-5}' fill='none' stroke='{ink}' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/>")
        b.append(lines(gx, gy + 40, gate, size=14.5, lh=19, weight=600 if num != "04" else 500,
                       fill=ink if num != "04" else t["muted"], anchor="middle"))
    # results loop back to the brief
    ly = 532
    x_end, x_start = cols[5] + cw / 2, cols[0] + cw / 2
    loop_d = (f"M{x_end+16} {gy} H{W-34} V{ly} H34 V{gy} H{x_start-22}")
    loop_len = (W - 34 - x_end - 16) + (ly - gy) + (W - 68) + (ly - gy) + (x_start - 22 - 34)
    b.append(f"<path d='{loop_d}' fill='none' stroke='{ink}' stroke-opacity='.3' stroke-width='1.6' stroke-dasharray='5 6'/>")
    b.append(f"<path d='M{x_start-30} {gy-6} L{x_start-21} {gy} L{x_start-30} {gy+6}' fill='none' stroke='{ink}' stroke-opacity='.45' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/>")
    lbl = "What sold, counted as paid enrollments in our own CRM and never by LinkedIn’s count, goes into the next brief"
    # legend
    fy = H - 30
    b.append(f"<circle cx='78' cy='{fy-5}' r='8' fill='{t['bg']}' stroke='{ink}' stroke-width='2'/>")
    b.append(text(96, fy, "my sign-off: Keep, Change or Kill, in one sheet", size=15, weight=500, fill=t["muted"]))
    b.append(f"<circle cx='478' cy='{fy-5}' r='8' fill='none' stroke='{ink}' stroke-opacity='.45' stroke-width='2' stroke-dasharray='3 3'/>")
    b.append(text(496, fy, "checked by script, no sign-off", size=15, weight=500, fill=t["muted"]))
    b.append(text(W - 64, fy, "Each stage is an agent in an agency role", size=15, weight=500, fill=t["muted"], anchor="end"))
    b.append(stage_sequence(cols, cw, cy, ch, gy, loop_d, loop_len))
    # the loop's label, a pill on the track, above the lit line
    pw = 840
    b.append(f"<rect x='{W/2-pw/2}' y='{ly-18}' width='{pw}' height='36' rx='18' fill='{t['panel']}' stroke='{ink}' stroke-opacity='.14'/>")
    b.append(f"<path d='M{W/2-pw/2+22} {ly+5} a7 7 0 1 1 3 -9' fill='none' stroke='{RED}' stroke-width='2' stroke-linecap='round'/>"
             f"<path d='M{W/2-pw/2+21} {ly-9} l5 5 l-6 2' fill='none' stroke='{RED}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>")
    b.append(text(W / 2 + 12, ly + 5.5, lbl, size=15.5, weight=500, fill=t["soft"], anchor="middle"))
    return svg(W, H, "\n".join(b), css="@media (prefers-reduced-motion: reduce){.lit{display:none}}",
               title="How an ad gets made: six stages, and nothing goes live without my sign-off",
               desc="Six stages in a row, each an agent in an agency role, each ending in a gate. "
                    + " ".join(f"{n} {name} ({role}): {' '.join(body)}. Gate: {' '.join(g)}." for n, name, role, body, g in STAGES)
                    + " What sold, counted as paid enrollments in our own CRM, loops back into the next brief.")


GATE = ["My yes is recorded: who, when, where, my words",
        "Merged to main, and unchanged since",
        "Daily and total budget within what I approved",
        "Every ad still matches its approved files",
        "Everything was built and checked as a draft",
        "A conversion is attached to every ad set"]


def approval(theme):
    t = THEMES[theme]
    W, H = 1200, 600
    ink = t["ink"]
    panel = PAPER if theme == "light" else "#161616"
    card = t["panel"] if theme == "light" else "#222221"
    P = 9.0  # one loop, seconds
    pct = lambda s: f"{s / P * 100:.2f}%"
    css = []
    for i in range(len(GATE)):
        a = 0.6 + i * 0.42
        css.append(f"@keyframes g{i}{{0%,{pct(a)}{{opacity:.18}}{pct(a+.25)},90%{{opacity:1}}96%,100%{{opacity:.18}}}}"
                   f".g{i}{{animation:g{i} {P}s linear infinite}}")
    flip = 0.6 + len(GATE) * 0.42 + 0.3
    css.append(f"@keyframes knob{{0%,{pct(flip)}{{transform:translateX(0)}}{pct(flip+.35)},90%{{transform:translateX(44px)}}96%,100%{{transform:translateX(0)}}}}"
               f".knob{{animation:knob {P}s cubic-bezier(.16,1,.3,1) infinite}}"
               f"@keyframes on{{0%,{pct(flip)}{{opacity:0}}{pct(flip+.3)},90%{{opacity:1}}96%,100%{{opacity:0}}}}"
               f".on{{animation:on {P}s linear infinite}}"
               f"@keyframes off{{0%,{pct(flip)}{{opacity:1}}{pct(flip+.3)},90%{{opacity:0}}96%,100%{{opacity:1}}}}"
               f".off{{animation:off {P}s linear infinite}}"
               "@media (prefers-reduced-motion: reduce){.knob,.on,.off,[class^='g']{animation:none!important}.on{opacity:1}.off{opacity:0}.knob{transform:translateX(44px)}}")
    b = [f"<rect width='{W}' height='{H}' rx='24' fill='{panel}'/>",
         f"<rect x='.5' y='.5' width='{W-1}' height='{H-1}' rx='24' fill='none' stroke='{ink}' stroke-opacity='.08'/>"]
    b.append(text(64, 76, "APPROVAL, LOCKED TO THE FILE", size=15, weight=700, fill=RED, ls=2.4))
    b.append(text(62, 128, "Approved means these exact files.", size=38, weight=600, fill=ink, ls=-1))
    # left: what I approve
    b.append(text(64, 184, "WHAT I APPROVE", size=13.5, weight=700, fill=t["muted"], ls=2))
    tx, ty, tw, th = 64, 206, 150, 200
    b.append(f"<rect x='{tx}' y='{ty}' width='{tw}' height='{th}' rx='12' fill='{card}' stroke='{ink}' stroke-opacity='.12'/>")
    b.append(f"<circle cx='{tx+18}' cy='{ty+18}' r='7' fill='{ink}' fill-opacity='.18'/>")
    b.append(f"<rect x='{tx+31}' y='{ty+14}' width='60' height='6' rx='3' fill='{ink}' fill-opacity='.30'/>")
    b.append(f"<rect x='{tx+12}' y='{ty+34}' width='118' height='5' rx='2.5' fill='{ink}' fill-opacity='.22'/>")
    b.append(f"<rect x='{tx+12}' y='{ty+44}' width='86' height='5' rx='2.5' fill='{ink}' fill-opacity='.22'/>")
    b.append(f"<rect x='{tx+10}' y='{ty+58}' width='130' height='108' rx='4' fill='{ink}' fill-opacity='.06'/>")
    b.append(f"<rect x='{tx+20}' y='{ty+70}' width='84' height='8' rx='3' fill='{ink}' fill-opacity='.6'/>")
    b.append(f"<rect x='{tx+20}' y='{ty+83}' width='58' height='8' rx='3' fill='{ink}' fill-opacity='.6'/>")
    b.append(agent_head(tx + 104, ty + 138, 0.34, line=ink, eye=ink, sw=1.4))
    b.append(f"<rect x='{tx+12}' y='{ty+176}' width='70' height='6' rx='3' fill='{ink}' fill-opacity='.4'/>")
    b.append(f"<rect x='{tx+96}' y='{ty+171}' width='42' height='15' rx='7.5' fill='none' stroke='{ink}' stroke-opacity='.5'/>")
    hx = 242
    rows = [("PICTURE, 1080 × 1080", "sha256  9f3c 41e0 … 7a1d"), ("WORDS AND LINK", "sha256  2b7e 0c55 … 44f2")]
    for i, (k, v) in enumerate(rows):
        yy = 224 + i * 70
        b.append(text(hx, yy, k, size=12.5, weight=700, fill=t["muted"], ls=1.4))
        b.append(f"<rect x='{hx}' y='{yy+10}' width='300' height='36' rx='8' fill='{card}' stroke='{ink}' stroke-opacity='.12'/>")
        b.append(text(hx + 14, yy + 34, v, size=16.5, weight=600, fill=ink, ls=.4))
    b.append(f"<rect x='{hx}' y='{368}' width='134' height='34' rx='17' fill='{RED}'/>")
    b.append(text(hx + 67, 390, "KEEP · RYAN", size=12.5, weight=700, fill=PAPER, anchor="middle", ls=1.4))
    b.append(text(hx + 150, 390, "in the approval sheet", size=15, weight=500, fill=t["muted"]))
    b.append(lines(64, 452, ["Change one word, re-render one pixel, or let", "30 days pass, and that ad goes back to review.",
                             "The rest of the round still launches."], size=16, lh=24, weight=500, fill=t["soft"]))
    # right: the go-live gate
    rx = 652
    b.append(f"<line x1='{rx-40}' y1='170' x2='{rx-40}' y2='{H-60}' stroke='{ink}' stroke-opacity='.10'/>")
    b.append(text(rx, 184, "THE GO-LIVE GATE", size=13.5, weight=700, fill=t["muted"], ls=2))
    for i, g in enumerate(GATE):
        yy = 226 + i * 38
        b.append(f"<g class='g{i}'>{check_icon(rx + 11, yy - 5, 11, ring=FOREST if theme == 'light' else '#3f8a6e', tick=PAPER)}"
                 + text(rx + 34, yy, g, size=16, weight=500, fill=ink) + "</g>")
    sy = 474
    b.append(f"<rect x='{rx}' y='{sy}' width='88' height='44' rx='22' fill='{ink}' fill-opacity='.10'/>")
    b.append(f"<rect class='on' x='{rx}' y='{sy}' width='88' height='44' rx='22' fill='{RED}'/>")
    b.append(f"<circle class='knob' cx='{rx+22}' cy='{sy+22}' r='17' fill='{PAPER}' stroke='{ink}' stroke-opacity='.15'/>")
    b.append(f"<g class='off'>{text(rx + 106, sy + 29, 'DRAFT', size=17, weight=700, fill=t['muted'], ls=1.6)}</g>")
    b.append(f"<g class='on'>{text(rx + 106, sy + 29, 'LIVE', size=17, weight=700, fill=RED, ls=1.6)}</g>")
    b.append(lines(rx + 186, sy + 18, ["Then one campaign goes live: the ads,", "then the ad sets, the campaign group last."],
                   size=15, lh=21, weight=500, fill=t["muted"]))
    return svg(W, H, "\n".join(b), css="".join(css),
               title="Approved means these exact files",
               desc="I approve an ad as two fingerprints: the sha256 of the picture file and of the words and link. Changing one word, re-rendering one pixel or letting 30 days pass sends that ad back to review, while the rest of the round still launches. A campaign goes live only when every check in the go-live gate passes: "
                    + "; ".join(GATE) + ". Then the ads go live, then the ad sets, then the campaign group.")


LOOKS = [  # research/2026-12-04-visual-audit, the art director's sorting, Ryan's "Looks right"
    ("Stock photo of people or a campus", 30, True),
    ("Talking-head video", 22, True),
    ("Branded type template", 13, False),
    ("Abstract “AI” imagery", 9, False),
    ("Report or dashboard mock-up", 8, False),
    ("Dark product promo card", 6, False),
    ("One big statistic", 5, False),
    ("Flat corporate vector illustration", 4, False),
]


def audit(theme):
    t = THEMES[theme]
    W, H = 1200, 620
    ink = t["ink"]
    ramp = [.66, .5, .38, .28, .2, .13]
    fills = []
    j = 0
    for name, n, person in LOOKS:
        if person:
            col, op = (RED, 1) if not fills else (RED, .55)
        else:
            col, op = ink, ramp[j]
            j += 1
        fills.append((col, op))
    css = (".tile{opacity:0;animation:tin .5s ease-out forwards}"
           "@keyframes tin{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}"
           ".tile{transform-box:fill-box;transform-origin:center}")
    b = []
    b.append(text(64, 64, "BEFORE ANY LOOK IS PROPOSED", size=15, weight=700, fill=RED, ls=2.4))
    b.append(f"<text x='62' y='114' font-size='38' font-weight='600' fill='{ink}' letter-spacing='-1'>98 competitor ads, sorted by look."
             f"<tspan fill='{t['muted']}'> 52 show a person.</tspan></text>")
    # one tile per ad
    x0, y0, s, g, ncol = 64, 170, 28, 6, 14
    k = 0
    for (name, n, person), (col, op) in zip(LOOKS, fills):
        for _ in range(n):
            x = x0 + (k % ncol) * (s + g)
            y = y0 + (k // ncol) * (s + g)
            b.append(f"<rect class='tile anim' style='animation-delay:{.2 + k * .018:.3f}s' x='{x}' y='{y}' width='{s}' height='{s}' rx='5' "
                     f"fill='{col}' fill-opacity='{op}'/>")
            k += 1
    x = x0 + (k % ncol) * (s + g)
    y = y0 + (k // ncol) * (s + g)
    b.append(f"<rect class='tile anim' style='animation-delay:{.2 + k * .018:.3f}s' x='{x+1}' y='{y+1}' width='{s-2}' height='{s-2}' rx='5' "
             f"fill='none' stroke='{ink}' stroke-opacity='.35' stroke-width='1.5' stroke-dasharray='3 3'/>")
    # legend with counts
    lx, rx = 620, 1136
    for i, ((name, n, person), (col, op)) in enumerate(zip(LOOKS, fills)):
        yy = 190 + i * 30
        b.append(f"<rect x='{lx}' y='{yy-13}' width='16' height='16' rx='4' fill='{col}' fill-opacity='{op}'/>")
        b.append(text(lx + 30, yy, name, size=16.5, weight=600 if person else 500, fill=ink if person else t["soft"]))
        b.append(text(rx, yy, str(n), size=16.5, weight=600, fill=RED if person else ink, anchor="end"))
    yy = 190 + len(LOOKS) * 30
    b.append(f"<rect x='{lx+1}' y='{yy-12}' width='14' height='14' rx='4' fill='none' stroke='{ink}' stroke-opacity='.4' stroke-dasharray='3 3'/>")
    b.append(text(lx + 30, yy, "Removed by LinkedIn before sorting", size=16.5, weight=500, fill=t["muted"]))
    b.append(text(rx, yy, "1", size=16.5, weight=600, fill=t["muted"], anchor="end"))
    b.append(f"<line x1='{lx}' y1='{yy+18}' x2='{rx}' y2='{yy+18}' stroke='{ink}' stroke-opacity='.14'/>")
    b.append(text(lx, yy + 46, "Read from LinkedIn’s public Ad Library, the newest ads of 13 advertisers,", size=14.5, weight=500, fill=t["muted"]))
    b.append(text(lx, yy + 66, "4 December 2026. Counts only: no competitor or ad is shown.", size=14.5, weight=500, fill=t["muted"]))
    # the open space
    oy = 486
    b.append(f"<line x1='64' y1='{oy-24}' x2='{W-64}' y2='{oy-24}' stroke='{ink}' stroke-opacity='.12'/>")
    b.append(f"<rect x='64' y='{oy}' width='96' height='96' rx='12' fill='{PAPER}' stroke='{RED}' stroke-width='2' stroke-dasharray='6 5'/>")
    b.append(f"<rect x='80' y='{oy+20}' width='46' height='7' rx='3' fill='{INK}' fill-opacity='.75'/>")
    b.append(f"<rect x='80' y='{oy+32}' width='30' height='7' rx='3' fill='{INK}' fill-opacity='.75'/>")
    b.append(f"<circle cx='136' cy='{oy+72}' r='7' fill='{LILAC}'/>")
    b.append(text(188, oy + 22, "THE OPEN SPACE", size=13.5, weight=700, fill=RED, ls=2))
    b.append(lines(188, oy + 50, ["A light, calm, paper-coloured ground with one quiet accent. None of the 98 looks like that,",
                                 "and it is already our brand, which also rules out stock photos. Ad Shop never draws a person with AI."],
                   size=16.5, lh=25, weight=500, fill=t["soft"]))
    return svg(W, H, "\n".join(b), css=css + REDUCED_MOTION,
               title="98 competitor ads, sorted by look: 52 show a person",
               desc="One tile per ad. " + "; ".join(f"{name}: {n}" for name, n, _ in LOOKS)
                    + "; removed by LinkedIn before sorting: 1. The first two looks show a person, 52 of 98. None sits on a light, calm, paper-coloured ground with one quiet accent, which is the open space and already our brand.")


if __name__ == "__main__":
    write(f"{OUT}/hero.svg", hero())
    for th in ("light", "dark"):
        write(f"{OUT}/stats-{th}.svg", stats(th))
        write(f"{OUT}/stages-{th}.svg", stages(th))
        write(f"{OUT}/approval-{th}.svg", approval(th))
        write(f"{OUT}/audit-{th}.svg", audit(th))
    print("wrote", OUT)
