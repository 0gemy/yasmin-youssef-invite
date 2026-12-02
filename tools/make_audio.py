import numpy as np, wave
sr = 32000
rng = np.random.default_rng(7)

chords = [
    [146.83, 220.00, 293.66, 369.99, 440.00],
    [123.47, 185.00, 246.94, 293.66, 369.99],
    [98.00, 146.83, 196.00, 246.94, 293.66],
    [110.00, 164.81, 220.00, 261.63, 329.63],
    [146.83, 220.00, 293.66, 369.99, 440.00],
    [123.47, 185.00, 246.94, 293.66, 369.99],
    [98.00, 146.83, 196.00, 246.94, 293.66],
    [110.00, 164.81, 220.00, 261.63, 329.63],
]
bar = 9.0
L = int(sr*bar*len(chords)); tail = int(sr*3.0); total = L + tail
t = np.arange(total, dtype=np.float32)/sr
sig = np.zeros(total, dtype=np.float32)

def env(n, attack, release):
    a = min(int(sr*attack), n//2); r = min(int(sr*release), n//2)
    e = np.ones(n, dtype=np.float32)
    if a > 0: e[:a] = np.linspace(0,1,a, dtype=np.float32)**1.5
    if r > 0: e[-r:] = np.linspace(1,0,r, dtype=np.float32)**1.2
    return e

for bi, ch in enumerate(chords):
    i0 = int(sr*bar*bi); i1 = min(i0 + int(sr*(bar+1.6)), total)
    n = i1-i0
    seg = np.zeros(n, dtype=np.float32)
    tt = t[i0:i1]
    for k, f in enumerate(ch):
        det = 1 + (k-2)*0.0012
        amp = 0.5 if k == 0 else 0.28
        for h in range(1,6):
            seg += (amp/(h**1.7))*np.sin(2*np.pi*f*h*det*tt + h*0.7).astype(np.float32)
    sig[i0:i1] += seg*env(n, 3.0, 3.0)

sig *= (1 + 0.06*np.sin(2*np.pi*0.08*t)).astype(np.float32)
b = 0.06
for _ in range(2):
    sig[1:] = sig[1:]*(1-b) + sig[:-1]*b
sig *= 0.75

pent = [587.33, 739.99, 880.00, 987.77, 1174.66, 880.00, 739.99, 587.33]
for i, tt0 in enumerate([2.0,6.5,12.0,16.0,21.5,27.0,31.0,36.5,42.0,47.0,52.5,57.0,62.5,67.0]):
    f = pent[i % len(pent)]
    i0 = int(sr*tt0); i1 = min(i0+int(sr*4.2), total); n = i1-i0
    tt_ = np.arange(n, dtype=np.float32)/sr
    e = np.exp(-tt_*1.15).astype(np.float32)
    tone = (np.sin(2*np.pi*f*tt_) + 0.35*np.sin(2*np.pi*2*f*tt_) +
            0.14*np.sin(2*np.pi*3*f*tt_) + 0.07*np.sin(2*np.pi*4*f*tt_)).astype(np.float32)
    sig[i0:i1] += 0.11*tone*e

# FFT reverb
ir_len = int(sr*1.4)
ir = (rng.normal(0,1,ir_len)*np.exp(-np.arange(ir_len)/(sr*0.45))).astype(np.float32)
ir /= np.abs(ir).sum()
nfft = 1 << int(np.ceil(np.log2(total + ir_len)))
S = np.fft.rfft(sig, nfft); I = np.fft.rfft(ir, nfft)
wet = np.fft.irfft(S*I, nfft)[:total].astype(np.float32)
sig = sig*0.85 + wet*0.55

xf = int(sr*3.0); w = np.linspace(0,1,xf, dtype=np.float32)
out = sig[:L].copy()
out[:xf] = out[:xf]*w + sig[L:L+xf]*(1-w)

d = int(sr*0.012)
left = out; right = np.concatenate([np.zeros(d, dtype=np.float32), out[:-d]])
st = np.stack([left*0.98, right*0.98], axis=1)
st /= np.max(np.abs(st))/0.82
pcm = (st*32767).astype(np.int16)
with wave.open('/tmp/theme.wav','wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(sr); f.writeframes(pcm.tobytes())
print("seconds:", round(L/sr,1))
