"""Verpakt bytes als een geldige WebAssembly-module met één datasegment en een geëxporteerd geheugen 'm'.
De app leest de bytes terug met WebAssembly.instantiate (zie PiperVoice.unwrap in js/piper-voice.js)."""

def leb(n):
    b = bytearray()
    while True:
        x = n & 0x7f; n >>= 7
        if n: b.append(x | 0x80)
        else: b.append(x); return bytes(b)

def section(i, body): return bytes([i]) + leb(len(body)) + body

def pack(data):
    pages = max(1, (len(data) + 65535) // 65536)
    mem = section(5, leb(1) + b'\x00' + leb(pages))
    exp = section(7, leb(1) + leb(1) + b'm' + b'\x02' + leb(0))
    seg = leb(1) + b'\x00' + b'\x41\x00\x0b' + leb(len(data)) + data
    return b'\x00asm\x01\x00\x00\x00' + mem + exp + section(11, seg)
