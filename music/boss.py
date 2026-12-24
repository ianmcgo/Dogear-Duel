from gamemusic import Song

A = "i i bII bII i i bVI V"
B = "iv iv i i bII bII V V"
OST = "D4:.5 D4:.25 D4:.25 F4:.5 D4:.5 A4:.5 D4:.5 Ab4:.5 F4:.5"
MEL = ("D4:1.5 A4:.5 G#4:1 A4:1 | F4:3 E4:.5 D4:.5 | Eb4:1.5 Bb4:.5 A4:1 Bb4:1 | G4:3 F4:.5 Eb4:.5 | "
       "D4:1.5 A4:.5 D5:1 C5:1 | A4:2 F4:1 A4:1 | Bb4:1.5 C5:.5 Bb4:1 F4:1 | A4:2 C#5:2")
MELB = "D5:2 Bb4:1 G4:1 | Bb4:3 D5:1 | F5:2 D5:1 A4:1 | D5:4 | Eb5:2 Bb4:1 G4:1 | Bb4:2 Eb5:2 | E5:2 C#5:2 | A4:2 E5:2"


def build():
    s = Song("The Binder", bpm=160, key="D", mode="phrygian")
    s.cue_type = "boss"
    s.reverb = "scoring_stage"
    s.section("intro", 1, 4)
    s.section("A", 5, 16)
    s.section("B", 21, 8)
    s.section("A2", 29, 8)
    s.set_loop(5, 37)
    org = s.track("organ", "pipe_organ", layer="base", role="pad")
    hc = s.track("harpsichord", "harpsichord", layer="base", role="rhythm")
    low = s.track("cellos", "cellos", layer="base", role="bass")
    cb = s.track("basses", "basses", layer="base")
    hn = s.track("horns", "horns", layer="melody")
    vn = s.track("violins", "violins", layer="melody", role="double")
    tr = s.track("trombones", "trombones", layer="melody", role="double")
    ch = s.track("choir", "choir", layer="melody", role="counter")
    bell = s.track("bell", "tubular_bells", layer="perc", role="counter", volume_db=-4)
    tk = s.track("taiko", "taiko", layer="perc")
    kit = s.track("kit", "kit_orchestral", layer="perc")
    bell.note(1, "D5", 4, 100)
    bell.note(3, "D5", 4, 104)
    hc.arp(1, "i i bII V", pattern="1 5 8 5 10 8 5 3", step=0.5, octave=4, vel=80)
    tk.ostinato(3, 2, "D3:.75 D3:.75 D3:.5 D3:.75 D3:.25 D3:.5 D3:.5", vel=92)
    for st, pr in ((5, A), (13, A), (21, B), (29, A)):
        hc.arp(st, pr, pattern="1 1 5 1 8 1 5 3", step=0.5 if st == 21 else 0.25, octave=4, vel=78)
        low.bass(st, pr, pattern="1 1 8 1 1 8 1 5", step=0.5, octave=3, vel=98, gate=.6)
        cb.bass(st, pr, pattern="1 - - - 1 - - -", step=0.5, octave=2, vel=98)
        org.chords(st, pr, low=50, high=74, n=4, vel=70, lead=True)
        tk.ostinato(st, 8, "D3:.75 D3:.75 D3:.5 D3:.75 D3:.25 D3:.5 D3:.5", vel=100)
        kit.drums(st, 8, {"bd": "x.......x.......", "snare": "....x.......x.oo"}, step=0.25)
        kit.hit(st, "crash", 104)
    org.dyn((5, 60), (13, 84), (21, 100), (29, 108), (36, 120))
    hn.melody(5, MEL, vel=102)
    hn.melody(13, MEL, vel=108)
    vn.melody(13, MEL, vel=98, transpose=12)
    ch.melody(13, "D4:4 | F4:4 | Eb4:4 | G4:4 | F4:4 | A4:4 | Bb4:4 | A4:4", vel=88)
    vn.melody(21, MELB, vel=108)
    hn.melody(21, "G4:4 | D4:4 | A4:4 | F4:4 | G4:4 | Eb4:4 | E4:4 | C#4:4", vel=96)
    ch.melody(21, "Bb4:4 | G4:4 | A4:4 | F4:4 | Bb4:4 | G4:4 | A4:4 | E4:4", vel=96)
    hn.melody(29, MEL, vel=114)
    tr.melody(29, MEL, vel=104, transpose=-12)
    vn.melody(29, MEL, vel=106, transpose=12)
    bell.note(13, "D5", 4, 90)
    bell.note(21, "D5", 4, 96)
    bell.note(29, "D5", 4, 100)
    kit.roll(36, 4, "snare", 40, 112)
    return s
