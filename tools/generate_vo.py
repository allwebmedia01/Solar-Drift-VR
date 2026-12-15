"""Optional online speech generation; use only if permitted by your service terms.
Install edge-tts yourself. Review pronunciation and commercial-use rights before exhibition.
Existing recordings are preserved unless --overwrite is explicitly passed.
"""
import argparse
import asyncio
import json
import pathlib
import edge_tts
ROOT=pathlib.Path(__file__).resolve().parents[1]
async def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--overwrite",action="store_true")
    parser.add_argument("--voice",default="th-TH-PremwadeeNeural")
    args=parser.parse_args()
    data={}
    for path in ("narration-th.json","astra-narration-th.json"):
        data.update(json.loads((ROOT/"docs"/path).read_text(encoding="utf-8")))
    folder=ROOT/"Assets/Resources/Audio/VO"
    folder.mkdir(parents=True,exist_ok=True)
    for key,script in data.items():
        target=folder/(key+".mp3")
        if target.exists() and not args.overwrite:
            print("KEEP",key);continue
        temp=folder/(key+".tmp")
        try:
            await edge_tts.Communicate(script,args.voice,rate="-8%").save(str(temp))
            if temp.stat().st_size<1024:
                raise RuntimeError("Unexpected empty clip: "+key)
            temp.replace(target)
            print("OK",key)
        finally:
            if temp.exists():temp.unlink()
if __name__=="__main__":
    asyncio.run(main())
