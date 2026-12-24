from gamemusic import Song


def build():
    s = Song("Page Turned", bpm=138, key="C", mode="major")
    s.cue_type = "victory"
    s.reverb = "chamber"
    s.set_end(6, tail_seconds=2.5)
    t = s.track("trumpets", "trumpets", role="lead")
    f = s.track("fiddle", "fiddle", role="double")
    h = s.track("horns", "horns", role="counter")
    b = s.track("bass", "acoustic_bass")
    a = s.track("accordion", "accordion", role="rhythm")
    x = s.track("xylophone", "xylophone", role="counter")
    k = s.track("kit", "kit_standard")
    m = "G4:.5 C5:.5 E5:.5 D5:.5 r:.5 E5:.5 G5:1 | A5:1 F5:.5 A5:.5 G5:1.5 E5:.5 | F5:.5 A5:.5 C6:.5 A5:.5 B5:1 D5:1 | E5:.5 G5:.5 E5:.5 G5:.5 C6:2 | C6:1 r:3"
    t.melody(1, m, vel=108, transpose=-12)
    f.melody(1, m, vel=100)
    h.melody(1, "E4:2 G4:2 | F4:2 E4:2 | A4:2 G4:2 | G4:2 E4:2 | E4:1 r:3", vel=94)
    p = "I IV IV V I I"
    b.bass(1, "I I IV I IV V I I", pattern="1 5 1 5", step=.5, beats=2, octave=2, vel=100)
    b.note(5, "C2", 1, 108)
    a.chords(1, "I IV I IV V I", beats=[4, 2, 2, 2, 2, 4], low=55, high=74, n=3, vel=80, rhythm=[(.5, .3), (1.5, .3)])
    x.melody(4, "C6:.25 D6:.25 E6:.25 G6:.25 C6:.25 D6:.25 E6:.25 G6:.25 C7:2 | C7:1 r:3", vel=90)
    k.drums(1, 4, {"kick": "x...x...x...x...", "snare": "..x...x...x...x.", "tamb": "x.x.x.x.x.x.x.x."}, step=.25)
    k.hit(5, "crash", 112)
    k.hit(5, "kick", 112)
    return s
