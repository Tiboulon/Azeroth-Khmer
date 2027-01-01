import asyncio, edge_tts, json, os
os.makedirs('out', exist_ok=True)
Z = '\u200b'
C = {'a':'ញ៉ូញួរ','b':'ង៉ូងឹត','c':'ងោងឹត','d':'ង៉ូងុយ','e':'ងោងុយ','g':'ងងឹត','h':'ងងុយ'}
S = ['{}', 'បន្ទប់នេះ{}ណាស់។']
V = {'f':'km-KH-SreymomNeural','m':'km-KH-PisethNeural'}
async def main():
    for v, n in V.items():
        for k, w in C.items():
            for i, s in enumerate(S):
                for _ in range(4):
                    try: await edge_tts.Communicate(s.format(w), n).save(f'out/{v}{k}{i}.mp3'); break
                    except Exception as e: print(v, k, i, e); await asyncio.sleep(2)
asyncio.run(main())
