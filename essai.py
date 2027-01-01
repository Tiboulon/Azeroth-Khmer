import asyncio, edge_tts, json, os
os.makedirs('out', exist_ok=True)
Z = '\u200b'
C = {'0':'ញញឹម','1':'ញរញឹម','2':'ញ ញឹម','3':'ញោញឹម','4':'ញ៉ញឹម','5':'ញ'+Z+'ញឹម','6':'ញរ ញឹម','7':'ញ៉ោញឹម','8':'ញ៉ូញឹម','9':'ញូញឹម'}
S = ['{}', 'ព្រឹកនេះ នាង{}ដាក់ខ្ញុំ។']
V = {'f':'km-KH-SreymomNeural','m':'km-KH-PisethNeural'}
async def main():
    for v, n in V.items():
        for k, w in C.items():
            for i, s in enumerate(S):
                for _ in range(4):
                    try: await edge_tts.Communicate(s.format(w), n).save(f'out/{v}{k}{i}.mp3'); break
                    except Exception as e: print(v, k, i, e); await asyncio.sleep(2)
asyncio.run(main())
