import asyncio,json
from playwright.async_api import async_playwright
songs=open('/home/claude/h/songs.json').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(permissions=['microphone'],viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
        await ctx.add_init_script("localStorage.setItem('gt-songs',"+json.dumps(songs)+");localStorage.setItem('gt-voice','false');")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/h/ct.html');await pg.wait_for_timeout(500)
        await pg.click('nav button[data-v=songs]');await pg.click('text=Sitting, Waiting, Wishing');await pg.wait_for_timeout(500)
        await pg.click('#learnBtn');await pg.click('.lp >> nth=0 >> text=Vormachen');
        for i in range(30):
            await pg.wait_for_timeout(2000);st=await pg.evaluate('window.__st()')
            if st['demo'] and i%3==0:await pg.screenshot(path=f'shots/p{i}.png')
            if st['res']:break
        st=await pg.evaluate('window.__st()');print('demo',st['demo'],'res',st['res'],st['msg'],st['btns']);await pg.screenshot(path='shots/d_end.png')
        print('errs',errs);await b.close()
asyncio.run(main())
