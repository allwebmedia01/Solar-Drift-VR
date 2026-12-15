"""Optional online Thai TTS generation. Install edge-tts separately. Review terms and output before exhibition use."""
import asyncio, json, pathlib
import edge_tts
ROOT=pathlib.Path(__file__).resolve().parents[1]
async def main():
    data=json.loads((ROOT/"docs/narration-th.json").read_text(encoding="utf-8"))
    folder=ROOT/"Assets/Resources/Audio/VO"
    folder.mkdir(parents=True,exist_ok=True)
    for key,script in data.items():
        await edge_tts.Communicate(script,"th-TH-PremwadeeNeural",rate="-8%").save(str(folder/(key+".mp3")))
        print(key)
if __name__=="__main__":
    asyncio.run(main())
