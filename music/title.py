from gamemusic import Song

A = "I V/7 vi IV I iii IV V"
B = "vi iii IV I ii IV V V"
MEL_A = "G4:1 C5:1 E5:1 | D5:2 B4:1 | C5:1 A4:1 E5:1 | F5:3 | E5:1 G5:1 E5:1 | D5:2 B4:1 | A4:1 C5:1 F5:1 | D5:3"
MEL_A2 = "G4:1 C5:1 E5:1 | D5:2 B4:1 | C5:1 A4:1 E5:1 | F5:2 A5:1 | G5:1 E5:1 C5:1 | E5:2 B4:1 | A4:1 D5:1 F5:1 | G5:3"
MEL_B = "E5:2 A5:1 | G5:2 E5:1 | F5:1 E5:1 C5:1 | E5:3 | D5:2 F5:1 | A5:2 F5:1 | G5:2 D5:1 | B4:3"


def build():
    s = Song("Open the Cover", bpm=108, key="C", mode="major", meter=(3, 4))
    s.cue_type = "title"
    s.reverb = "hall"
    s.section("A", 1, 16)
    s.section("B", 17, 8)
    s.section("A2", 25, 8)
    s.set_loop(1, 33)
    A = "I V vi IV I iii IV V"
    harp = s.track("harp", "harp", layer="base")
    pad = s.track("strings", "strings_slow", layer="base")
    bass = s.track("bass", "basses", layer="base")
    mb = s.track("music box", "music_box", layer="melody", role="lead")
    cl = s.track("clarinet", "clarinet", layer="melody", role="lead")
    fl = s.track("flute", "flute", layer="melody", role="counter")
    vc = s.track("cello", "cello_solo", layer="melody", role="counter")
    pz = s.track("pizz", "pizz", layer="base", role="rhythm", volume_db=-3)
    for st, pr in ((1, A), (9, A), (17, B), (25, A)):
        harp.arp(st, pr, pattern="1 5 8 10 8 5", step=0.5, octave=3, vel=66)
        if st > 1:
            pad.chords(st, pr, low=50, high=74, n=4, vel=66, lead=True)
            bass.bass(st, pr, pattern="1 - - - 5 -", step=0.5, octave=2, vel=76)
            pz.arp(st, pr, pattern=". 5 8", step=1, octave=3, vel=70)
    mb.melody(1, MEL_A, vel=88, transpose=12)
    cl.melody(9, MEL_A2, vel=92)
    vc.melody(9, "C4:3 | B3:3 | A3:3 | C4:3 | E4:3 | G3:3 | A3:3 | B3:3", vel=78)
    fl.melody(17, MEL_B, vel=90)
    vc.melody(17, "A3:3 | B3:3 | A3:3 | G3:3 | F3:3 | A3:3 | B3:3 | D4:3", vel=84)
    cl.melody(17, "C5:3 | B4:3 | A4:3 | G4:3 | A4:3 | C5:3 | B4:3 | G4:3", vel=74)
    cl.melody(25, MEL_A2, vel=98)
    mb.melody(25, MEL_A2, vel=80, transpose=12)
    fl.melody(25, "E5:3 | G5:3 | E5:3 | C5:3 | G5:3 | G5:3 | F5:3 | B5:3", vel=74)
    pad.dyn((9, 66), (17, 84), (24, 100), (25, 92), (32, 78))
    return s
