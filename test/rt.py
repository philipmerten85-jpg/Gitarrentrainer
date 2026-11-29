import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture=/home/claude/h/strum.wav%noloop','--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(permissions=['microphone'],viewport={'width':390,'height':844})
        await ctx.add_init_script("localStorage.setItem('gt-voice','false');")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/h/ct.html');await pg.wait_for_timeout(500)
        await pg.click('nav button[data-v=lib]');await pg.click('text=Viertel gedämpft');await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('#bpm').value=70;document.querySelector('#bpm').dispatchEvent(new Event('input'))")
        await pg.click('#micBtn');p0=await pg.evaluate('performance.now()')
        await pg.click('#startBtn');await pg.evaluate(f'window.__sync({p0},2.0)')
        await pg.wait_for_timeout(19000)
        st=await pg.evaluate('window.__st()');await pg.screenshot(path='shots/9_rhyres.png')
        print('pract',st['pract'],'mode',st['mode'],'bpm',st['bpm'],'hits',st['hits'],'miss',st['misses'])
        print('offs',[ (e['s'][0],e['off']) for e in st['ev']])
        print(st['res'],'|',st['msg'],'|',st['sheet']);print('errs',errs);print('rLog',st['rl'])
        await b.close()
asyncio.run(main())
