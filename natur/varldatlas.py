# Läser och skriver prototyp/varldar/<id>/naturatlas.js: var varje växt i en annan värld ligger i världens egna bilder. Används av atlas.py och uppifran_atlas.py
import os, json, re
fil = lambda v: os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../prototyp/varldar/{v}/naturatlas.js')
def las(v):
    if not os.path.exists(fil(v)): return {}
    return json.loads(re.search(r"naturatlas: (\{.*\}) \}\);", open(fil(v)).read(), re.S)[1])
def skriv(v, del_, lista):
    """del_ = vanlig, film (från sidan, till 3D-vyn) eller karta (uppifrån)"""
    A = las(v); A[del_] = lista; delar = ',\n'.join(f'"{k}": {{\n' + ',\n'.join(f'  "{n}": {json.dumps(x)}' for n, x in A[k].items()) + '\n}' for k in ('vanlig', 'film', 'karta') if k in A)
    open(fil(v), 'w').write(f"// Var varje växt ligger i bilderna i img/varldar/{v}/natur/. Skapas av natur/atlas.py och natur/uppifran_atlas.py, ändra inte för hand.\n// vanlig och film: samma tal som i naturatlas.js. karta: samma som i kartatlas.js\nVARLD.lagg('{v}', {{ naturatlas: {{\n{delar}\n}} }});\n")
