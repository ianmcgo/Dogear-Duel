from gamemusic import Song


def build():
    s = Song("Dropped Stitch", bpm=84, key="A", mode="minor")
    s.cue_type = "defeat"
    s.reverb = "hall"
    s.set_end(5, tail_seconds=3)
    b = s.track("bassoon", "bassoon", role="lead")
    c = s.track("clarinet", "clarinet", role="counter")
    p = s.track("strings", "strings_slow")
    h = s.track("harp", "harp", role="rhythm")
    bs = s.track("bass", "basses")
    b.melody(1, "E4:1.5 C4:.5 D4:1 B3:1 | C4:1.5 A3:.5 B3:2 | A3:1 F3:1 G#3:1 B3:1 | A3:4", vel=94)
    c.melody(1, "r:2 F4:2 | E4:2 D4:2 | C4:2 B3:2 | C4:4", vel=78)
    p.chords(1, "i iv i V bVI V i", beats=[2, 2, 2, 2, 2, 2, 4], low=48, high=70, n=4, vel=66, lead=True)
    bs.bass(1, "i iv i V bVI V i i", beats=2, pattern="1", step=2, octave=2, vel=74)
    h.arp(4, "i", pattern="1 5 8 10 12 15 . .", step=.5, octave=3, vel=60)
    return s
