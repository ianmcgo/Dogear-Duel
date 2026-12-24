from gamemusic import Song

A = "i i bVII bVII bVI bVI iv V"
B = "bIII bVII iv i bIII bVII bVI V"
C = "bVI bVI bVII bVII i i V V"
MEL_A = ("E5:.5 r:.5 E5:.5 A5:1 G#5:.5 A5:1 | E5:1.5 C5:.5 D5:1 E5:1 | D5:.5 r:.5 D5:.5 G5:1 F#5:.5 G5:1 | D5:1.5 B4:.5 C5:1 D5:1 | "
         "C5:.5 r:.5 C5:.5 F5:1 E5:.5 F5:1 | A5:1.5 G5:.5 F5:1 E5:1 | D5:1 F5:1 A5:1 F5:1 | E5:3 r:1")
MEL_A2 = ("E5:.5 r:.5 E5:.5 A5:1 G#5:.5 A5:1 | E5:1.5 C5:.5 D5:1 E5:1 | D5:.5 r:.5 D5:.5 G5:1 F#5:.5 G5:1 | B5:1.5 A5:.5 G5:1 D5:1 | "
          "C5:.5 r:.5 C5:.5 F5:1 E5:.5 F5:1 | A5:1.5 C6:.5 A5:1 F5:1 | D6:1 C6:1 A5:1 F5:1 | E5:2 G#5:2")
MEL_B = ("G5:2 E5:1 C5:1 | D5:1.5 G5:.5 B5:2 | A5:1.5 G5:.5 F5:1 D5:1 | E5:3 A4:.5 B4:.5 | "
         "C5:1 E5:1 G5:1 C6:1 | B5:1.5 A5:.5 G5:2 | A5:1 G5:.5 F5:.5 E5:1 C5:1 | B4:2 E5:2")
CNT_B = "E4:4 | D4:4 | F4:4 | E4:4 | G4:4 | G4:4 | F4:4 | E4:2 G#4:2"
MEL_C = "A4:1 C5:1 F5:2 | E5:1 C5:1 A4:2 | B4:1 D5:1 G5:2 | F5:1 D5:1 B4:2 | C5:1 E5:1 A5:2 | G5:1 E5:1 C5:2 | B4:4 | E5:4"


def build():
    s = Song("Dog-Eared", bpm=152, key="A", mode="minor")
    s.cue_type = "battle"
    s.reverb = "chamber"
    s.section("intro", 1, 4)
    s.section("A", 5, 16)
    s.section("B", 21, 8)
    s.section("C", 29, 8)
    s.set_loop(5, 37)
    acc = s.track("accordion comp", "accordion", layer="base", role="rhythm", volume_db=-3)
    pz = s.track("pizz", "pizz", layer="base", role="rhythm")
    bass = s.track("bass", "acoustic_bass", layer="base")
    fid = s.track("fiddle", "fiddle", layer="melody")
    clar = s.track("clarinet", "clarinet", layer="melody", role="double")
    horn = s.track("horns", "horns", layer="melody", role="counter")
    trp = s.track("trumpets", "trumpets", layer="melody", role="double")
    xyl = s.track("xylophone", "xylophone", layer="melody", role="counter", volume_db=-3)
    pad = s.track("strings", "strings", layer="base", role="pad")
    kit = s.track("kit", "kit_standard", layer="perc")
    tb = s.track("tamb", "kit_orchestral", layer="perc", volume_db=-4)

    kit.drums(1, 2, {"rim": "x..x..x.x..x.x.x"}, step=0.25)
    kit.drums(3, 1, {"kick": "x..x..x.x..x..x.", "rim": "....x.......x..."}, step=0.25)
    kit.roll(4, 4, "snare", 35, 112)
    pz.arp(1, "i i i V", pattern="1 5 8 5 10 8 5 3", step=0.5, octave=3, vel=84)
    bass.bass(3, "i V", pattern="1 . 1 5 . 5 8 5", step=0.5, octave=2, vel=98)
    xyl.melody(3, "A5:.5 r:.5 A5:.5 E5:.5 r:.5 E5:.5 C5:.5 E5:.5 | G#5:.5 B5:.5 E6:1 r:2", vel=88)

    for st, pr in ((5, A), (13, A), (21, B), (29, C)):
        light = st == 29
        pz.arp(st, pr, pattern="1 5 8 5 10 8 5 3", step=0.5, octave=3)
        if not light:
            acc.chords(st, pr, low=55, high=76, n=3, vel=74, rhythm=[(.5, .3), (1.5, .3), (2.5, .3), (3.5, .3)])
        bass.bass(st, pr, pattern="1 . . 5 . 5 8 5" if light else "1 . 1 5 . 5 8 5", step=0.5, octave=2, vel=100)
        kit.drums(st, 8, {"kick": "x..x....x..x....", "snare": "....x.......x..o", "hh": "x.o.x.o.x.o.x.o."} if not light
                  else {"kick": "x.......x..x....", "rim": "....x..x....x..."}, step=0.25)
        tb.drums(st, 8, {"tamb": "..x...x...x...x."}, step=0.25)
    kit.hit(5, "crash", 104)
    kit.hit(21, "crash", 108)
    fid.melody(5, MEL_A, vel=98)
    fid.melody(13, MEL_A2, vel=106)
    clar.melody(13, MEL_A2, vel=92, transpose=-12)
    horn.melody(13, "A3:4 | C4:4 | B3:4 | D4:4 | C4:4 | F4:4 | D4:4 | E4:2 D4:2", vel=84)
    trp.melody(21, MEL_B, vel=96, transpose=-12)
    fid.melody(21, MEL_B, vel=106)
    horn.melody(21, CNT_B, vel=92)
    pad.chords(21, B, low=52, high=74, n=4, vel=76, lead=True)
    pad.chords(29, C, low=52, high=72, n=4, vel=66, lead=True)
    pad.dyn((21, 92), (28, 104), (29, 60), (36, 118))
    clar.clear(29, 37)
    fid.melody(29, MEL_C, vel=88)
    xyl.melody(29, "r:2 F5:.5 A5:.5 C6:1 | r:2 A5:.5 F5:.5 C5:1 | r:2 G5:.5 B5:.5 D6:1 | r:2 B5:.5 G5:.5 D5:1 | r:2 A5:.5 C6:.5 E6:1 | r:2 C6:.5 A5:.5 E5:1 | E5:.5 G#5:.5 B5:.5 E6:.5 r:2 | r:4", vel=82)
    kit.roll(36, 4, "snare", 30, 112)
    return s
