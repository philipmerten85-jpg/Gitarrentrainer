import asyncio,json,sys
from playwright.async_api import async_playwright
songs=open('/home/claude/h/songs.json').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,permissions=['microphone'])
        await ctx.add_init_script("localStorage.setItem('gt-songs',"+json.dumps(songs)+");localStorage.setItem('gt-voice','false');")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('console:'+m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/gitarrentrainer/index.html');await pg.wait_for_timeout(700)
        # 1) Übungen: Strumming-Liste
        await pg.click('nav button[data-v=lib]');await pg.wait_for_timeout(300);await pg.screenshot(path='shots/1_lib.png')
        # 2) Folk-Muster mit Akkorden
        await pg.click('text=Folk-Muster mit G – C – D – Em');await pg.wait_for_timeout(500);await pg.screenshot(path='shots/2_strum.png')
        await pg.click('#practSeg button[data-p=all]');await pg.wait_for_timeout(400);await pg.screenshot(path='shots/3_chordblocks.png')
        # 3) Song öffnen
        await pg.click('nav button[data-v=songs]');await pg.wait_for_timeout(500);await pg.screenshot(path='shots/4_songs.png')
        await pg.click('text=Sitting, Waiting, Wishing');await pg.wait_for_timeout(800);await pg.screenshot(path='shots/5_song.png')
        await pg.click('#learnBtn');await pg.wait_for_timeout(500);await pg.screenshot(path='shots/6_learn.png')
        await pg.click('.lp >> nth=1 >> text=Akkordwechsel');await pg.wait_for_timeout(600);await pg.screenshot(path='shots/7_chordstep.png')
        # Lexikon
        await pg.click('nav button[data-v=lib]');await pg.click('#chLexBtn');await pg.wait_for_timeout(600);await pg.screenshot(path='shots/8_lex.png')
        print('errors:',errs[:10]);await b.close()
asyncio.run(main())
