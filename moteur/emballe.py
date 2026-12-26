"""Assemble moteur.js : le module WebAssembly et les poids appris (int16), en base64."""
import array,base64
b=lambda x:base64.b64encode(x).decode()
P={}
for n in range(2,7):
    w=array.array('f',open(f'w{n}.bin','rb').read());P[n]=b(array.array('h',[max(-32767,min(32767,round(x*4096))) for x in w]).tobytes())
    print(n,min(w),max(w))
open('../moteur.js','w').write("// Fabriqué par moteur/emballe.py à partir de moteur/engine.c. Ne pas modifier à la main.\nconst MOTEUR={wasm:'"+b(open('moteur.wasm','rb').read())+"',poids:{"+",\n".join(f"{n}:'{p}'" for n,p in P.items())+"}};\n")
