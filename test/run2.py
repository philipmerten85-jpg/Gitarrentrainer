import asyncio,sys,json,os
from playwright.async_api import async_playwright
wav,html,dur=sys.argv[1],sys.argv[2],float(sys.argv[3])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',f'--use-file-for-fake-audio-capture={wav}%noloop','--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(permissions=['microphone'])
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file://'+html);await pg.wait_for_timeout(500)
        import os
        if os.environ.get('EXP'):
            await pg.evaluate('window.__expAt='+os.environ['EXP'])
        await pg.click('#micBtn');t0=await pg.evaluate('window.__t0=performance.now()')
        await pg.wait_for_timeout(int(dur*1000))
        r=await pg.evaluate('({on:window.__on||[],fp:window.__fp||[],lo:window.__lo||[]})')
        r['t0']=t0;r['errs']=errs;json.dump(r,open(os.environ.get('OUT','res.json'),'w'));await b.close()
asyncio.run(main())
