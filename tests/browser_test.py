"""Private local smoke test; requires Python Playwright and Chromium."""
from playwright.sync_api import sync_playwright
import json
from pathlib import Path
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width': 820,'height':1180},has_touch=True,accept_downloads=True)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765')
    assert page.locator('.art img').evaluate('e=>e.complete && e.naturalWidth>0')
    assert 'Sir Alistair Edmund Wyrmington' in page.locator('.wyrm-name').inner_text()
    initial=page.locator('.wyrm-speech').inner_text()
    page.get_by_role('button',name='Zaczep smoka').click()
    assert page.locator('.wyrm-speech').inner_text()!=initial
    page.get_by_label('Częstotliwość komentarzy smoka').select_option('off')
    assert page.get_by_role('button',name='Zaczep smoka').is_disabled()
    page.reload()
    assert page.get_by_label('Częstotliwość komentarzy smoka').input_value()=='off'
    page.get_by_label('Częstotliwość komentarzy smoka').select_option('standard')
    page.get_by_role('button',name='Stwórz zestaw').click()
    page.locator('#title').fill('Test pairs')
    page.locator('#pairs').fill('Hose | Wąż\nExit | Wyjście\nMask | Maska')
    page.get_by_role('button',name='Zapisz zestaw').click()
    page.get_by_role('heading',name='Test pairs').wait_for()
    page.get_by_role('button',name='Zagraj: Matching').click()
    assert page.locator('.wyrm-speech').inner_text()
    assert page.locator('.game').count()==1
    page.get_by_role('button',name='Hose',exact=True).click()
    page.get_by_role('button',name='Maska',exact=True).click()
    assert 'Not quite' in page.locator('.status').inner_text()
    for a,b in [('Hose','Wąż'),('Exit','Wyjście'),('Mask','Maska')]:
        page.get_by_role('button',name=a,exact=True).click()
        page.get_by_role('button',name=b,exact=True).click()
    assert '1 mistake' in page.locator('.finish').inner_text()
    assert page.locator('.wyrm-figure').get_attribute('data-mood')=='pleased'
    page.get_by_role('button',name='Wróć do zestawu').click()
    page.get_by_role('button',name='Zagraj: Flashcards').click()
    for i in range(3):
        page.get_by_role('button',name='Reveal answer').click()
        page.get_by_role('button',name='Still learning' if i==0 else 'I knew it').click()
    page.get_by_role('button',name='Review missed cards').click()
    page.get_by_role('button',name='Reveal answer').click()
    page.get_by_role('button',name='I knew it').click()
    assert '1 known' in page.locator('.game').inner_text()
    page.get_by_role('button',name='Wróć do zestawu').click()
    page.get_by_role('button',name='Zagraj: Multiple choice').click()
    key={'Hose':'Wąż','Exit':'Wyjście','Mask':'Maska'}
    for i in range(3):
        q=page.locator('.game h2').inner_text()
        page.get_by_role('button',name=key[q],exact=True).click()
        page.get_by_role('button',name='View results' if i==2 else 'Next question').click()
    assert '3 / 3 correct' in page.locator('.finish').inner_text()
    page.reload()
    page.get_by_role('button',name='The Archive',exact=True).click()
    assert page.get_by_role('heading',name='Test pairs').count()==1
    page.get_by_role('button',name='Powiel').click()
    assert page.get_by_role('heading',name='Test pairs (kopia)').count()==1
    with page.expect_download() as dl:
        page.get_by_role('button',name='Eksportuj wszystko').click()
    f=dl.value.path()
    assert len(json.loads(Path(f).read_text())['collections'])==2
    page.locator('#import-file').set_input_files(str(f))
    page.get_by_text('Zaimportowano zestawy: 2.').wait_for()
    assert page.locator('.collection').count()==4
    page.on('dialog',lambda d:d.accept())
    page.get_by_role('button',name='Usuń').first.click()
    assert page.locator('.collection').count()==3
    page.get_by_role('button',name='Edytuj').first.click()
    page.locator('#title').fill('Edytujed collection')
    page.get_by_role('button',name='Zapisz zestaw').click()
    page.get_by_role('heading',name='Edytujed collection').wait_for()
    # Create a grammar collection with alternate accepted answer.
    page.get_by_role('button',name='The Forge',exact=True).click()
    page.locator('#collection-type').select_option('gapfill')
    page.locator('#title').fill('Grammar field test')
    page.locator('#group').fill('SPBW3')
    page.locator('#pairs').fill("She ___ called. | has not | hasn't")
    page.get_by_role('button',name='Sprawdź zestaw').click()
    assert 'Zestaw jest poprawny' in page.locator('.editor .status').inner_text()
    page.get_by_role('button',name='Zapisz zestaw').click()
    page.get_by_role('button',name='Zagraj: Gap fill').click()
    page.locator('#written-answer').fill("hasn’t")
    page.get_by_role('button',name='Check answer').click()
    assert 'Correct!' in page.locator('.game .status').inner_text()
    page.get_by_role('button',name='View results').click()
    assert '1 / 1 correct' in page.locator('.finish').inner_text()
    page.get_by_role('button',name='The Archive',exact=True).click()
    page.get_by_label('Szukaj zestawu').fill('SPBW3')
    assert page.locator('.collection').count()==1
    page.get_by_label('Filtr rodzaju zestawu').select_option('choice')
    assert page.locator('.collection').count()==0
    for width,height in [(390,844),(820,1180),(1440,900)]:
        page.set_viewport_size({'width':width,'height':height})
        page.get_by_role('button',name='Strona główna',exact=True).click()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        page.screenshot(path='/tmp/firewyrm-'+str(width)+'.png')
    assert not errors,errors
    browser.close()
    print('Browser smoke test passed: creation, matching, missed-card review, quiz, reload, duplicate, export/import, delete, edit, three viewport widths; no JS exceptions.')
