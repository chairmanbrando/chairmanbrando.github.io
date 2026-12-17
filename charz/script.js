const charz = {
    find:    ['©',      '®',     '™',       '‘',  '’',  '“', '”', '•',      '–', '—',  '⸺', '…',   '·',        "\r\n", "\r", '\t',   '′',  '″'],
    replace: ['&copy;', '&reg;', '&trade;', '\'', '\'', '"', '"', '&bull;', '-', '--', '--',   '...', '&middot;', "\n",   "\n", '    ', '\'', '"']
}

// The ones above are more or less aligned with their replacements. These, however, are impossible to align due to lacking font support. 🙃
const ligs = {
    find:    ['Ꜳ', 'ꜳ', 'Æ', 'æ', 'Ꜵ', 'ꜵ', 'Ꜷ', 'ꜷ', 'Ꜹ', 'ꜹ', 'Ꜻ', 'ꜻ', 'Ꜽ', 'ꜽ', '🙰', 'ﬀ', 'ﬃ', 'ﬄ', 'ﬁ', 'ﬂ', 'Ƕ', 'ƕ', '℔', 'Ỻ', 'ỻ', 'Œ', 'œ', 'Ꝏ', 'ꝏ', 'ꭢ', 'ẞ', 'ß', 'ﬆ', 'ﬅ', 'Ꜩ', 'ꜩ', 'ᵫ', 'ꭣ', 'Ꝡ', 'ꝡ', 'Ꟗ ꟗ', 'ꟕ', 'ꟓ'],
    replace: ['AA', 'aa', 'AE', 'ae', 'AO', 'ao', 'AU', 'au', 'AV', 'av', 'AV', 'av', 'AY', 'ay', 'et', 'f‌f', 'f‌f‌i', 'f‌f‌l', 'f‌i', 'f‌l', 'Hv', 'hv', 'lb', 'lL', 'll', 'OE', 'oe', 'OO', 'oo', 'ɔe', 'ſs', 'ſz', 'st', 'ſt', 'TZ', 'tz', 'ue', 'uo', 'VY', 'vy', 'ſs', 'ƿƿ', 'þþ',]
};

const domReady = function (fn) {
    (document.readyState === 'loading') ? document.addEventListener('DOMContentLoaded', fn) : fn();
}

// To the clipboard we go!
const copyContentsToClipboard = function (elem) {
    if (! elem.value) return false;

    try {
        elem.select();
        navigator.clipboard.writeText(elem.value);
        return true;
    } catch (e) {
        return false;
    }
}

// Swiped: https://stackoverflow.com/a/37949642
const replaceArray = function (string, finds, replaces, onMatch = () => {}) {
    let i, regex = [], map = {};

    for (i = 0; i < finds.length; i++) {
        regex.push(finds[i].replace(/([-[\]{}()*+?.\\^$|#,])/g, '\\$1'));
        map[finds[i]] = replaces[i];
    }

    regex = regex.join('|');
    string = string.replace(new RegExp(regex, 'g'), (matched) => {
        onMatch();
        return map[matched];
    });

    return string;
}

// Let's get this dorodango rolling.
domReady(function () {
    const $in   = document.querySelector('#input');
    const $inc  = document.querySelector('#input + .count');
    const $out  = document.querySelector('#output');
    const $outc = document.querySelector('#output + .count');

    let changes = 0;
    const tally = () => changes++;

    $in.addEventListener('click', (e) => {
        e.target.select();
    });

    // Charz to Plaintext -- 🅰 to 🅱
    const charify = function (text) {
        changes = 0;

        text = text.replaceAll(/  +/g, () => (tally(), ' '));
        text = text.replaceAll(/\[\d{1,3}\]/g, () => (tally(), ''));
        text = text.replaceAll(/\[[a-z]\]/g, () => (tally(), ''));
        text = replaceArray(text, charz.find, charz.replace, tally);
        text = replaceArray(text, ligs.find, ligs.replace, tally);

        if (text.indexOf('%') > -1) {
            try {
                const escapes = text.match(/%[0-9a-f]{2}/gi) || [];
                text = decodeURIComponent(text);
                changes += escapes.length;
            } catch (e) {
                console.log(e);
            }
        }

        return text;
    };

    // Plaintext to Charz -- 🅱 to 🅰
    const wordify = function (text) {
        changes = 0;

        text = replaceArray(text,
            ['&copy;', '&reg;', '&trade;', '&bull;', '&middot;', '(c)', '(C)', '(r)', '(R)', '(tm)', '(TM)'],
            ['©',      '®',     '™',       '•',      '·',        '©',   '©',   '®',   '®',   '™',    '™'],
            tally);

        text = text.replaceAll('...', () => (tally(), '…'));
        text = text.replaceAll(/(?<!-)---?(?!-)/g, () => (tally(), '—'));
        text = text.replaceAll(/(?<=\S) - (?=\S)/g, () => (tally(), ' – '));

        // Gotta pick a direction for the quotes. If it starts something it's a
        // lefty; if not it's a righty. Bare apostrophes are always righties.
        const opener = /(^|[\s([{<—–-])/.source;

        text = text.replaceAll(new RegExp(opener + '"', 'gm'), (_, pre) => (tally(), pre + '“'));
        text = text.replaceAll('"', () => (tally(), '”'));
        text = text.replaceAll(new RegExp(opener + "'", 'gm'), (_, pre) => (tally(), pre + '‘'));
        text = text.replaceAll("'", () => (tally(), '’'));

        return text;
    };

    $in.addEventListener('input', (e) => {
        const convert = (document.body.dataset.mode === 'reverse') ? wordify : charify;
        $out.value = convert(e.target.value);
    });

    $in.addEventListener('input', (e) => {
        $inc.textContent = e.target.value.length;
        $out.dispatchEvent(new Event('input', { bubbles: true }));

        // Couldn't catch a `paste` event even on `document` for some reason. 🤷‍♀️
        if (e.inputType === 'insertFromPaste') {
            setTimeout(() => $out.click(), 150);
        }
    });

    $out.addEventListener('click', (e) => {
        if (copyContentsToClipboard(e.target)) {
            e.target.parentElement.querySelector('.copied').style.animationName = 'fadeOut';
        }
    });

    $out.addEventListener('input', (e) => {
        $outc.textContent = `${e.target.value.length} (${changes})`;
    });

    document.querySelectorAll('.field .copied').forEach((e) => {
        e.addEventListener('animationend', (e) => {
            e.target.style.animationName = '';
        });
    });
});
