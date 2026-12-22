# Läser en bild från rita_natur.py: färg (sRGB, 0-1), täckning och de sex ljusen (H V U F B A), allt som numpy
import OpenEXR, numpy as np
def las(fil):
    k = {n: c for p in OpenEXR.File(fil).parts for n, c in p.channels.items()}
    def f(slut):
        for n in k:
            if n.endswith(slut) or n.endswith(slut + '.RGBA') or n.endswith(slut + '.RGB'): return np.asarray(k[n].pixels, np.float32)
        raise KeyError(slut + ' finns inte: ' + ', '.join(k))
    alfa = f('Combined')[..., 3]; farg = f('Diffuse Color')[..., :3] + f('Transmission Color')[..., :3]
    ljus = {x: f('Combined_' + x)[..., :3] for x in 'HVUFBA'}
    return alfa, farg, ljus
srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, .0031308, None) ** (1 / 2.4) - .055)
