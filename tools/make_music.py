"""Renders the original background loop: soft piano and strings, raga Mohanam.
Usage: python3 tools/make_music.py   (needs numpy, scipy, ffmpeg)"""
import numpy as np, subprocess, wave, os
from scipy.signal import lfilter, fftconvolve

SR = 44100
BEAT = 60 / 66
SA = 293.66  # D
R = {'S':1,'R':9/8,'G':5/4,'P':3/2,'D':5/3}
rng = np.random.default_rng(7)

def hz(n):
    o = 2.0 ** (n.count("'") - n.count(","))
    return SA * R[n[0]] * o

# (note, beats) - four lines of 16 beats each
veena = [
 [('G',1),('P',1),('D',1),("S'",1),('D',.5),('P',.5),('G',1),('P',2),('G',1),('R',1),('G',.5),('P',.5),('G',.5),('R',.5),('S',4)],
 [('S',.5),('R',.5),('G',1),('G',.5),('R',.5),('G',1),('P',1),('D',1),('P',2),('G',.5),('P',.5),('D',.5),("S'",.5),('D',1),('P',1),('G',2),('R',2)],
 [("S'",2),("R'",1),("S'",1),('D',1),('P',1),('D',2),("G'",1),("R'",1),("S'",.5),("R'",.5),("S'",.5),('D',.5),('P',2),('D',2)],
 [("S'",.5),('D',.5),('P',1),('D',.5),('P',.5),('G',1),('P',.5),('G',.5),('R',1),('G',1),('R',1),('S',1),('D,',1),('S',1),('R',1),('S',4)],
]
LINE = 16 * BEAT
total = int(4 * LINE * SR)
dry = np.zeros((total, 2))

def add(sig, at, gain, pan=0.0):
    i = int(at * SR) % total
    idx = (np.arange(len(sig)) + i) % total   # tails wrap -> seamless loop
    dry[idx, 0] += sig * gain * np.sqrt((1 - pan) / 2)
    dry[idx, 1] += sig * gain * np.sqrt((1 + pan) / 2)

def piano(f, dur):
    t = np.arange(int(dur*SR)) / SR
    y = sum(a * np.sin(2*np.pi*f*k*np.sqrt(1+0.0004*k*k)*t) * np.exp(-t*(1.1+0.7*k)*(f/300)**0.4)
            for k, a in [(1,1),(2,.42),(3,.18),(4,.09),(5,.04)])
    env = np.minimum(1, t/0.008) * np.clip((dur-t)/0.25, 0, 1)
    return y * env / 1.4

def pad(f, dur):
    t = np.arange(int(dur*SR)) / SR
    y = sum(np.sin(2*np.pi*f*d*t) + 0.25*np.sin(4*np.pi*f*d*t) for d in (0.997, 1.0, 1.003))
    return y * np.minimum(1, t/1.2) * np.clip((dur-t)/1.2, 0, 1) / 3.5

# one soft chord for each 4 beats (root, third/second, fifth)
chords = [[.5, .75, 1.25], [5/12, .625, 1.0], [.375, .5625, .9], [.5, .75, 1.25]]
for li, line in enumerate(veena):
    assert abs(sum(b for _, b in line) - 16) < 1e-9, li
    t = li * LINE
    for note, b in line:
        add(piano(hz(note), b*BEAT + 2.0), t + rng.normal(0, .008), 0.34 * rng.uniform(.85, 1.05), 0.1)
        t += b * BEAT
    for c, chord in enumerate(chords):
        start = li*LINE + c*4*BEAT
        for k, r in enumerate(chord):
            add(pad(SA*r, 4*BEAT + 1.2), start, 0.055, (k-1)*0.5)
        for k, r in enumerate([chord[0], chord[1], chord[2], chord[1]]):
            add(piano(SA*r, 2.2), start + k*BEAT, 0.12, -0.3)

# room reverb, wrapped so the loop stays seamless
n = int(2.2*SR); tt = np.arange(n)/SR
out = np.zeros_like(dry)
for ch in range(2):
    ir = rng.normal(0, 1, n) * np.exp(-tt*3.0)
    ir = lfilter([0.3], [1, -0.7], ir); ir /= np.sqrt((ir**2).sum())
    wet = fftconvolve(dry[:, ch], ir)
    w = wet[:total].copy(); w[:len(wet)-total] += wet[total:]
    out[:, ch] = dry[:, ch] + 0.35 * w
out *= 0.85 / np.abs(out).max()

os.makedirs('assets/music', exist_ok=True)
with wave.open('assets/music/tmp.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((out * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','assets/music/tmp.wav','-b:a','128k','assets/music/generated.mp3'], check=True)
os.remove('assets/music/tmp.wav')
print('seconds', total/SR, 'rms', np.sqrt((out**2).mean()))
