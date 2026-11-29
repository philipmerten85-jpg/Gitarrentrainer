import asyncio,sys,json
from playwright.async_api import async_playwright
wav,html,seq,dur=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',f'--use-file-for-fake-audio-capture={wav}%noloop'])
        pg=await (await b.new_context(permissions=['microphone'])).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file://'+html);await pg.wait_for_timeout(400)
        await pg.evaluate(f"window.__load('{seq}')");await pg.evaluate("window.__start()")
        await pg.click('#micBtn');t0=await pg.evaluate('performance.now()')
        await pg.wait_for_timeout(int(dur*1000))
        h=await pg.evaluate('window.__hits||[]');wr=await pg.evaluate('window.__wr||[]');print(' Fehlgriffe:',len(wr));[print('   ',round((w['t']-t0)/1000,2),w) for w in wr]
        print(' Treffer:',[(round((x['t']-t0)/1000,2),x['i'],x['m']) for x in h],errs)
        await b.close()
asyncio.run(main())
