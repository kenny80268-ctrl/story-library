"""Check the shelf cards against the real readers in a temporary Chrome profile."""
import json
from http.server import ThreadingHTTPServer
from shutil import which
import subprocess
import threading
import time

from test_guozi_reader import QuietHandler, wd

LIB = 'story-library-v1'
GUOZI = 'guozi-s1-preview-v1'
STAR = 'story-starcrew-01'
KEYS = {'mist': LIB, 'guozi': GUOZI, 'starcrew': STAR}
SAVES = {
    LIB: {'mist': {'page': 53}, 'magic': {'page': 5}, 'lastBook': 'mist',
          'theme': 'day', 'textMode': True,
          'quizzes': {'mist/53': {'0': 1, '2': '一段心得'}, 'magic/10': {'0': 2}}},
    GUOZI: {'page': 11, 'chapterIntro': True, 'answers': {'9': 1},
            'font': 26, 'textMode': True, 'day': True},
    STAR: {'page': 74, 'medals': {'belt': True, 'route': True},
           'font': 24, 'textMode': True, 'day': True}
}


def run(base, session):
    def post(path, **body):
        return wd('POST', 'session/' + session + '/' + path, body)

    def js(code, *args):
        header = """const by=id=>document.getElementById(id), card=id=>document.querySelector('[data-book="'+id+'"]'),
            select=(id,cls)=>card(id).querySelector('.'+cls);"""
        return post('execute/sync', script=header + code, args=list(args))

    def wait(code):
        for _ in range(150):
            if js('return !!(' + code + ')'):
                return
            time.sleep(.1)
        raise AssertionError((code, js('return [location.pathname, document.body.innerText.slice(0,240)]')))

    def saves():
        return js("return Object.fromEntries(Object.keys(localStorage).filter(k=>k!=='story-explorer-v1').map(k=>[k,JSON.parse(localStorage.getItem(k))]))")

    def press(book, button):
        js('select(arguments[0],arguments[1]).click()', book, button)

    def shelf():
        wait("by('books')?.childElementCount===5 && !by('library').hidden")

    def to_shelf():
        js("by('back').click()")
        shelf()

    def seed():
        js("for (const [key,value] of Object.entries(arguments[0])) localStorage.setItem(key,JSON.stringify(value))", SAVES)
        post('refresh')
        shelf()

    post('url', url=base + '/index.html')
    shelf()
    assert js("return [...document.querySelectorAll('.book .reset')].every(b=>b.disabled)")
    seed()
    for width in (320, 360, 390, 650, 768, 820, 1024, 1280):
        post('goog/cdp/execute', cmd='Emulation.setDeviceMetricsOverride',
             params={'width': width, 'height': 850, 'deviceScaleFactor': 1, 'mobile': width < 1100})
        assert js("""return document.documentElement.scrollWidth<=innerWidth+1 &&
          [...document.querySelectorAll('.book')].every(c=>{
            const actions=[...c.querySelectorAll('button')];
            return actions.length===3 && actions.every(b=>b.clientWidth>=44 && b.clientHeight>=44 &&
              b.scrollWidth<=b.clientWidth+1 && b.getBoundingClientRect().right<=c.getBoundingClientRect().right);
          })"""), width
        press('starcrew', 'reset')
        assert js("return by('resetDialog').open && by('resetDialog').scrollWidth<=by('resetDialog').clientWidth+1")
        js("by('cancelReset').click()")
        assert saves() == SAVES
    print('Eight viewport widths, tap targets and cancel OK', flush=True)

    for book, key in KEYS.items():
        seed()
        press(book, 'primary')
        wait("by('pageNum')?.value==='" + str({'mist': 53, 'guozi': 11, 'starcrew': 74}[book]) + "'")
        if book == 'guozi':
            assert js("return by('chapter').textContent.includes('扉頁')")
        to_shelf()
        before = saves()
        press(book, 'reread')
        wait("by('prev')?.disabled && by('pageImage')?.naturalWidth>0 && !by('reader').hidden")
        assert js("return by('pageNum').value") == ('1' if book == 'mist' else '')
        after = saves()
        if book == 'mist':
            before[LIB]['mist']['page'] = 1
            assert before[LIB]['mist']['visited']==[53]
            before[LIB]['mist']['visited'] = [1,53]
        else:
            before[key]['page'] = 0
            if book == 'guozi':
                before[key]['chapterIntro'] = False
                assert js("return by('inventory').textContent.includes('1')")
            else:
                assert js("return by('inventory').textContent.includes('2/17')")
        assert before == after, (book, before, after)
        to_shelf()
        assert not js("return select(arguments[0],'reset').disabled", book)
        press(book, 'reset')
        assert js("""return by('resetDialog').open && document.activeElement===by('cancelReset') &&
            by('resetBook').textContent.includes(card(arguments[0]).querySelector('h3').textContent)""", book)
        js("by('cancelReset').click()")
        assert saves() == after
        seed()
        press(book, 'reset')
        assert saves() == SAVES
        js("by('confirmReset').click()")
        assert js("return !by('resetDialog').open && select(arguments[0],'reset').disabled && select(arguments[0],'mini-progress').firstChild.style.width==='0%'", book)
        post('refresh')
        shelf()
        expected = json.loads(json.dumps(SAVES))
        if book == 'mist':
            del expected[LIB]['mist'], expected[LIB]['lastBook'], expected[LIB]['quizzes']['mist/53']
        elif book == 'guozi':
            expected[key].update(page=0, chapterIntro=False, answers={})
        else:
            expected[key].update(page=0, medals={})
        assert saves() == expected, (book, saves(), expected)
        press(book, 'primary')
        wait("by('prev')?.disabled && by('pageImage')?.naturalWidth>0 && !by('reader').hidden")
        if book != 'mist':
            assert js("return by('inventory').textContent.includes(' 0')")
        to_shelf()
        print(book, 'resume, cover, achievements, cancel, selective reset, preferences and reload OK', flush=True)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), QuietHandler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        driver = subprocess.Popen([which('chromedriver'), '--port=9515'])
        sid = None
        try:
            for _ in range(60):
                try:
                    wd('GET', 'status')
                    break
                except OSError:
                    time.sleep(.1)
            options = {'args': ['--headless=new', '--mute-audio', '--disable-dev-shm-usage']}
            sid = wd('POST', 'session', {'capabilities': {'alwaysMatch': {
                'browserName': 'chrome', 'goog:chromeOptions': options}}})['sessionId']
            run('http://127.0.0.1:' + str(server.server_port), sid)
        finally:
            if sid:
                wd('DELETE', 'session/' + sid)
            driver.terminate()
            server.shutdown()
