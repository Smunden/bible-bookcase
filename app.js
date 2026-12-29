'use strict';
/* Bible Bookcase. The only Bible text here is the short list in VERSES; chapters open in YouVersion. */

// ---------- books ----------
const BOOKS = {};
const SHELVES = [
  ['Law', 'GEN Genesis 50|EXO Exodus 40|LEV Leviticus 27|NUM Numbers 36|DEU Deuteronomy 34'],
  ['History', 'JOS Joshua 24|JDG Judges 21|RUT Ruth 4|1SA 1 Samuel 31|2SA 2 Samuel 24|1KI 1 Kings 22|2KI 2 Kings 25|1CH 1 Chronicles 29|2CH 2 Chronicles 36|EZR Ezra 10|NEH Nehemiah 13|EST Esther 10'],
  ['Poetry and wisdom', 'JOB Job 42|PSA Psalms 150|PRO Proverbs 31|ECC Ecclesiastes 12|SNG Song of Songs 8'],
  ['Major prophets', 'ISA Isaiah 66|JER Jeremiah 52|LAM Lamentations 5|EZK Ezekiel 48|DAN Daniel 12'],
  ['Minor prophets', 'HOS Hosea 14|JOL Joel 3|AMO Amos 9|OBA Obadiah 1|JON Jonah 4|MIC Micah 7|NAM Nahum 3|HAB Habakkuk 3|ZEP Zephaniah 3|HAG Haggai 2|ZEC Zechariah 14|MAL Malachi 4'],
  ['Gospels and Acts', 'MAT Matthew 28|MRK Mark 16|LUK Luke 24|JHN John 21|ACT Acts 28'],
  ['Paul’s letters', 'ROM Romans 16|1CO 1 Corinthians 16|2CO 2 Corinthians 13|GAL Galatians 6|EPH Ephesians 6|PHP Philippians 4|COL Colossians 4|1TH 1 Thessalonians 5|2TH 2 Thessalonians 3|1TI 1 Timothy 6|2TI 2 Timothy 4|TIT Titus 3|PHM Philemon 1'],
  ['General letters and Revelation', 'HEB Hebrews 13|JAS James 5|1PE 1 Peter 5|2PE 2 Peter 3|1JN 1 John 5|2JN 2 John 1|3JN 3 John 1|JUD Jude 1|REV Revelation 22'],
].map(([name, s], shelf) => ({ name, ids: s.split('|').map(x => {
  const m = x.match(/^(\S+) (.+) (\d+)$/);
  BOOKS[m[1]] = { id: m[1], name: m[2], n: +m[3], shelf };
  return m[1];
}) }));
const ALL = Object.keys(BOOKS);
const at = i => SHELVES[i].ids;
// Smallest to largest: finishing a chapter celebrates the largest one it completes.
const GROUPS = [
  { id: 'law', name: 'the Law', ids: at(0) },
  { id: 'history', name: 'the Old Testament history books', ids: at(1) },
  { id: 'poetry', name: 'the poetry and wisdom books', ids: at(2) },
  { id: 'major', name: 'the major prophets', ids: at(3) },
  { id: 'minor', name: 'the minor prophets', ids: at(4) },
  { id: 'gospels', name: 'the Gospels', ids: at(5).slice(0, 4) },
  { id: 'paul', name: 'Paul’s letters', ids: at(6) },
  { id: 'general', name: 'the general letters', ids: at(7).slice(0, 8) },
  { id: 'prophets', name: 'the prophets', ids: [...at(3), ...at(4)] },
  { id: 'nt', name: 'the New Testament', ids: [5, 6, 7].flatMap(at) },
  { id: 'ot', name: 'the Old Testament', ids: [0, 1, 2, 3, 4].flatMap(at) },
  { id: 'bible', name: 'the Bible', ids: ALL },
];
const TOTAL = ALL.reduce((s, b) => s + BOOKS[b].n, 0);

// ---------- colors: one per shelf ----------
const PALETTES = {
  // Shown two across in Settings: light palettes on the left, dark ones on the right.
  glass:   ['Esther', '#EEF1F7', '#1B2340', '#2447B5 #B3203F #E9A21B #0E7C5A #6B3FA0 #1590A6 #D9527E #DB6524'],
  night:   ['Magdalene', '#141B34', '#E9ECFA', '#F3C969 #7EA8F0 #B79CEB #6FD0C5 #F090A8 #F5A66B #9AD48A #D4D9F2'],
  galilee: ['Junia', '#E6F1F3', '#0F3440', '#0B5C7A #2E7D78 #D9B65C #3C6FA8 #58B0BF #16425B #7FC2B0 #1A7894'],
  zacchaeus: ['Zacchaeus', '#1D2227', '#EAEFF3', '#8DB3DA #C3CBD3 #6D9AC6 #A3B4C4 #7EADC0 #DAE2E9 #95A3CB #9BA6B0'],
  sunrise: ['Moses', '#FDEBE8', '#4A1F2E', '#8E3B6F #E4572E #F5BE41 #C73E5C #F29335 #5D3A74 #EE7A7A #B5483A'],
  nicodemus: ['Nicodemus', '#261A2C', '#F3EAF0', '#F2B25C #C7CBE0 #E0809A #B59BE0 #E9D9A8 #8FB3D9 #D99A7A #93C9B8'],
  pastel:  ['Thomas', '#FFFBEF', '#4B3820', '#F8D568 #F9B384 #FBE59A #F5A05F #F3C246 #FFCDA0 #D9DF9C #F6AC94'],
  naomi:   ['Naomi', '#2B1B14', '#F8EFE6', '#E2505A #AEB03C #C9713B #3DB37C #2FBFD0 #D752A3 #D6E34F #9C5FE8'],
};
const VERSIONS = [['111', 'NIV'], ['59', 'ESV'], ['1', 'KJV'], ['114', 'NKJV'], ['116', 'NLT'], ['1713', 'CSB']];

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v * t + rgb(b)[i] * (1 - t)).toString(16).padStart(2, '0')).join('');
const lum = h => rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const on = c => contrast(c, '#FFFFFF') >= contrast(c, '#10162B') ? '#FFFFFF' : '#10162B';
const pal = () => { const [name, bg, ink, c] = PALETTES[state.palette]; return { name, bg, ink, colors: c.split(' ') }; };
const shades = shelf => { const p = pal(), c = p.colors[shelf]; const soft = state.palette === 'pastel'; /* pale colors need a stronger tint to show */ return { tint: mix(c, p.bg, soft ? .36 : .16), part: mix(c, p.bg, soft ? .66 : .42), full: c, on: on(c) }; };
const vars = shelf => { const s = shades(shelf); return `--tint:${s.tint};--part:${s.part};--full:${s.full};--on:${s.on}`; };

// Shown after a chapter is marked. Berean Standard Bible, public domain.
const VERSES = [
  ["Joshua 1:8", "This Book of the Law must not depart from your mouth; meditate on it day and night, so that you may be careful to do everything written in it. For then you will prosper and succeed in all you do."],
  ["Psalm 1:2", "But his delight is in the Law of the LORD, and on His law he meditates day and night."],
  ["Psalm 19:7", "The Law of the LORD is perfect, reviving the soul; the testimony of the LORD is trustworthy, making wise the simple."],
  ["Psalm 19:8", "The precepts of the LORD are right, bringing joy to the heart; the commandments of the LORD are radiant, giving light to the eyes."],
  ["Psalm 119:11", "I have hidden Your word in my heart that I might not sin against You."],
  ["Psalm 119:18", "Open my eyes that I may see wondrous things from Your law."],
  ["Psalm 119:103", "How sweet are Your words to my taste—sweeter than honey in my mouth!"],
  ["Psalm 119:105", "Your word is a lamp to my feet and a light to my path."],
  ["Psalm 119:130", "The unfolding of Your words gives light; it informs the simple."],
  ["Proverbs 30:5", "Every word of God is flawless; He is a shield to those who take refuge in Him."],
  ["Isaiah 40:8", "The grass withers and the flowers fall, but the word of our God stands forever."],
  ["Isaiah 55:11", "…so My word that proceeds from My mouth will not return to Me empty, but it will accomplish what I please, and it will prosper where I send it."],
  ["Jeremiah 15:16", "Your words were found, and I ate them. Your words became my joy and my heart’s delight. For I bear Your name, O LORD God of Hosts."],
  ["Matthew 4:4", "But Jesus answered, “It is written: ‘Man shall not live on bread alone, but on every word that comes from the mouth of God.’”"],
  ["Romans 15:4", "For everything that was written in the past was written for our instruction, so that through endurance and the encouragement of the Scriptures, we might have hope."],
  ["Hebrews 4:12", "For the word of God is living and active. Sharper than any double-edged sword, it pierces even to dividing soul and spirit, joints and marrow. It judges the thoughts and intentions of the heart."],
  ["Isaiah 30:21", "And whether you turn to the right or to the left, your ears will hear this command behind you: “This is the way. Walk in it.”"],
  ["Jeremiah 33:3", "Call to Me, and I will answer and show you great and unsearchable things you do not know."],
  ["Luke 11:28", "But He replied, “Blessed rather are those who hear the word of God and obey it.”"],
  ["John 10:27", "My sheep listen to My voice; I know them, and they follow Me."],
  ["Romans 10:17", "Consequently, faith comes by hearing, and hearing by the word of Christ."],
  ["James 1:22", "Be doers of the word, and not hearers only. Otherwise, you are deceiving yourselves."],
  ["2 Timothy 3:16–17", "All Scripture is God-breathed and is useful for instruction, for conviction, for correction, and for training in righteousness, so that the man of God may be complete, fully equipped for every good work."],
  ["John 8:31–32", "If you continue in My word, you are truly My disciples. Then you will know the truth, and the truth will set you free."],
];

// Shown when a book is finished: one well-known verse from each. Also Berean Standard Bible.
const BOOK_VERSES = {
  "GEN": ["Genesis 1:1", "In the beginning God created the heavens and the earth."],
  "EXO": ["Exodus 14:14", "The LORD will fight for you; you need only to be still."],
  "LEV": ["Leviticus 19:18", "Do not seek revenge or bear a grudge against any of your people, but love your neighbor as yourself. I am the LORD."],
  "NUM": ["Numbers 6:24–26", "May the LORD bless you and keep you; may the LORD cause His face to shine upon you and be gracious to you; may the LORD lift up His countenance toward you and give you peace."],
  "DEU": ["Deuteronomy 6:5", "And you shall love the LORD your God with all your heart and with all your soul and with all your strength."],
  "JOS": ["Joshua 1:9", "Have I not commanded you to be strong and courageous? Do not be afraid; do not be discouraged, for the LORD your God is with you wherever you go."],
  "JDG": ["Judges 6:12", "And the angel of the LORD appeared to Gideon and said, “The LORD is with you, O mighty man of valor.”"],
  "RUT": ["Ruth 1:16", "For wherever you go, I will go, and wherever you live, I will live; your people will be my people, and your God will be my God."],
  "1SA": ["1 Samuel 16:7", "The LORD does not see as man does. For man sees the outward appearance, but the LORD sees the heart."],
  "2SA": ["2 Samuel 22:31", "As for God, His way is perfect; the word of the LORD is flawless. He is a shield to all who take refuge in Him."],
  "1KI": ["1 Kings 19:12", "After the earthquake there was a fire, but the LORD was not in the fire. And after the fire came a still, small voice."],
  "2KI": ["2 Kings 6:16", "“Do not be afraid,” Elisha answered, “for those who are with us are more than those who are with them.”"],
  "1CH": ["1 Chronicles 16:34", "Give thanks to the LORD, for He is good; His loving devotion endures forever."],
  "2CH": ["2 Chronicles 7:14", "If My people who are called by My name humble themselves and pray and seek My face and turn from their wicked ways, then I will hear from heaven, forgive their sin, and heal their land."],
  "EZR": ["Ezra 7:10", "For Ezra had set his heart to study the Law of the LORD, to practice it, and to teach its statutes and ordinances in Israel."],
  "NEH": ["Nehemiah 8:10", "Do not grieve, for the joy of the LORD is your strength."],
  "EST": ["Esther 4:14", "And who knows if perhaps you have come to the kingdom for such a time as this?"],
  "JOB": ["Job 19:25", "But I know that my Redeemer lives, and in the end He will stand upon the earth."],
  "PSA": ["Psalm 23:1", "The LORD is my shepherd; I shall not want."],
  "PRO": ["Proverbs 3:5–6", "Trust in the LORD with all your heart, and lean not on your own understanding; in all your ways acknowledge Him, and He will make your paths straight."],
  "ECC": ["Ecclesiastes 3:1", "To everything there is a season, and a time for every purpose under heaven."],
  "SNG": ["Song of Songs 8:7", "Mighty waters cannot quench love; rivers cannot sweep it away."],
  "ISA": ["Isaiah 40:31", "But those who wait upon the LORD will renew their strength; they will mount up with wings like eagles; they will run and not grow weary, they will walk and not faint."],
  "JER": ["Jeremiah 29:11", "For I know the plans I have for you, declares the LORD, plans to prosper you and not to harm you, to give you a future and a hope."],
  "LAM": ["Lamentations 3:22–23", "Because of the loving devotion of the LORD we are not consumed, for His mercies never fail. They are new every morning; great is Your faithfulness!"],
  "EZK": ["Ezekiel 36:26", "I will give you a new heart and put a new spirit within you; I will remove your heart of stone and give you a heart of flesh."],
  "DAN": ["Daniel 2:20", "Blessed be the name of God forever and ever, for wisdom and power belong to Him."],
  "HOS": ["Hosea 6:6", "For I desire mercy, not sacrifice, and the knowledge of God rather than burnt offerings."],
  "JOL": ["Joel 2:28", "And afterward, I will pour out My Spirit on all people. Your sons and daughters will prophesy, your old men will dream dreams, your young men will see visions."],
  "AMO": ["Amos 5:24", "But let justice roll on like a river, and righteousness like an ever-flowing stream."],
  "OBA": ["Obadiah 21", "And the kingdom will belong to the LORD."],
  "JON": ["Jonah 2:9", "But I, with the voice of thanksgiving, will sacrifice to You. I will fulfill what I have vowed. Salvation is from the LORD!"],
  "MIC": ["Micah 6:8", "He has shown you, O man, what is good. And what does the LORD require of you but to act justly, to love mercy, and to walk humbly with your God?"],
  "NAM": ["Nahum 1:7", "The LORD is good, a stronghold in the day of distress; He cares for those who trust in Him."],
  "HAB": ["Habakkuk 3:18", "Yet I will exult in the LORD; I will rejoice in the God of my salvation!"],
  "ZEP": ["Zephaniah 3:17", "The LORD your God is among you; He is mighty to save. He will rejoice over you with gladness; He will quiet you with His love; He will rejoice over you with singing."],
  "HAG": ["Haggai 2:9", "The latter glory of this house will be greater than the former, says the LORD of Hosts. And in this place I will provide peace, declares the LORD of Hosts."],
  "ZEC": ["Zechariah 4:6", "Not by might nor by power, but by My Spirit, says the LORD of Hosts."],
  "MAL": ["Malachi 4:2", "But for you who fear My name, the sun of righteousness will rise with healing in its wings, and you will go out and leap like calves from the stall."],
  "MAT": ["Matthew 6:33", "But seek first the kingdom of God and His righteousness, and all these things will be added unto you."],
  "MRK": ["Mark 10:45", "For even the Son of Man did not come to be served, but to serve, and to give His life as a ransom for many."],
  "LUK": ["Luke 19:10", "For the Son of Man came to seek and to save the lost."],
  "JHN": ["John 3:16", "For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life."],
  "ACT": ["Acts 1:8", "But you will receive power when the Holy Spirit comes upon you, and you will be My witnesses in Jerusalem, and in all Judea and Samaria, and to the ends of the earth."],
  "ROM": ["Romans 8:28", "And we know that God works all things together for the good of those who love Him, who are called according to His purpose."],
  "1CO": ["1 Corinthians 13:13", "And now these three remain: faith, hope, and love; but the greatest of these is love."],
  "2CO": ["2 Corinthians 5:17", "Therefore if anyone is in Christ, he is a new creation. The old has passed away. Behold, the new has come!"],
  "GAL": ["Galatians 5:22–23", "But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control. Against such things there is no law."],
  "EPH": ["Ephesians 2:8–9", "For it is by grace you have been saved through faith, and this not from yourselves; it is the gift of God, not by works, so that no one can boast."],
  "PHP": ["Philippians 4:13", "I can do all things through Christ who gives me strength."],
  "COL": ["Colossians 3:23", "Whatever you do, work at it with your whole being, for the Lord and not for men."],
  "1TH": ["1 Thessalonians 5:16–18", "Rejoice at all times. Pray without ceasing. Give thanks in every circumstance, for this is God’s will for you in Christ Jesus."],
  "2TH": ["2 Thessalonians 3:3", "But the Lord is faithful, and He will strengthen you and guard you from the evil one."],
  "1TI": ["1 Timothy 4:12", "Let no one despise your youth, but set an example for the believers in speech, in conduct, in love, in faith, in purity."],
  "2TI": ["2 Timothy 1:7", "For God has not given us a spirit of fear, but of power, love, and self-control."],
  "TIT": ["Titus 3:5", "He saved us, not by the righteous deeds we had done, but according to His mercy, through the washing of new birth and renewal by the Holy Spirit."],
  "PHM": ["Philemon 6", "I pray that your partnership in the faith may become effective as you fully acknowledge every good thing that is ours in Christ."],
  "HEB": ["Hebrews 11:1", "Now faith is the assurance of what we hope for and the certainty of what we do not see."],
  "JAS": ["James 1:5", "Now if any of you lacks wisdom, he should ask God, who gives generously to all without finding fault, and it will be given to him."],
  "1PE": ["1 Peter 5:7", "Cast all your anxiety on Him, because He cares for you."],
  "2PE": ["2 Peter 3:9", "The Lord is not slow in keeping His promise as some understand slowness, but is patient with you, not wanting anyone to perish but everyone to come to repentance."],
  "1JN": ["1 John 1:9", "If we confess our sins, He is faithful and just to forgive us our sins and to cleanse us from all unrighteousness."],
  "2JN": ["2 John 6", "And this is love, that we walk according to His commandments. This is the very commandment you have heard from the beginning, that you must walk in love."],
  "3JN": ["3 John 4", "I have no greater joy than to hear that my children are walking in the truth."],
  "JUD": ["Jude 24–25", "Now to Him who is able to keep you from stumbling and to present you unblemished in His glorious presence, with great joy—to the only God our Savior be glory, majesty, dominion, and authority through Jesus Christ our Lord before all time, and now, and for all eternity. Amen."],
  "REV": ["Revelation 21:4", "He will wipe away every tear from their eyes, and there will be no more death or mourning or crying or pain, for the former things have passed away."],
};

// ---------- saved progress ----------
// Keeps the app’s first name on purpose: changing this would lose everyone’s saved reading.
const KEY = 'bible-track:v1';
const state = { read: {}, palette: 'glass', version: '111', queue: [] };
function clean(raw) {
  const out = {};
  for (const id of ALL) {
    const list = raw && raw[id];
    if (!Array.isArray(list)) continue;
    const ok = [...new Set(list)].filter(c => Number.isInteger(c) && c >= 1 && c <= BOOKS[id].n).sort((a, b) => a - b);
    if (ok.length) out[id] = ok;
  }
  return out;
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    state.read = clean(s.read);
    if (Array.isArray(s.queue)) state.queue = s.queue.filter(i => VERSES[i]);
    if (PALETTES[s.palette]) state.palette = s.palette;
    if (VERSIONS.some(v => v[0] === s.version)) state.version = s.version;
  } catch (e) { /* first visit, or storage is off */ }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { toast('This browser isn’t saving your reading. Turn off private browsing and try again.'); }
}
const got = id => (state.read[id] || []).length;
const done = id => got(id) === BOOKS[id].n;
const allDone = ids => ids.every(done);
const chaptersRead = () => ALL.reduce((s, b) => s + got(b), 0);
const booksRead = () => ALL.filter(done).length;
const plural = (n, w) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;

// ---------- screens ----------
const $ = s => document.querySelector(s);
const view = $('#view');
let celebrate = false, alsoFinished = '', celebrateTimer;

function paint() {
  const p = pal(), r = document.documentElement.style;
  r.setProperty('--bg', p.bg); r.setProperty('--ink', p.ink);
  r.setProperty('--line', mix(p.ink, p.bg, .3)); r.setProperty('--quiet', mix(p.ink, p.bg, .78));
  $('meta[name=theme-color]').content = p.bg;
  const dark = lum(p.bg) < .2;
  r.colorScheme = dark ? 'dark' : 'light';
}
// How far each book stops short of the top of its shelf, in Bible order. Set by hand so no pattern shows.
const DROPS = [
  10, 0, 22, 5, 15,
  6, 20, 28, 3, 9, 24, 13, 0, 5, 26, 11, 18,
  17, 0, 8, 3, 12,
  0, 12, 4, 19, 27,
  7, 23, 14, 2, 28, 18, 25, 5, 10, 21, 0, 15,
  3, 21, 9, 26, 13,
  16, 0, 6, 22, 11, 2, 14, 0, 3, 19, 8, 28, 12,
  4, 24, 10, 17, 27, 13, 21, 7, 0,
];
const spineHeight = id => 134 - DROPS[ALL.indexOf(id)];
const grow = id => 1 + Math.min(BOOKS[id].n, 80) / 45;

function shelfScreen() {
  const n = chaptersRead();
  view.innerHTML = `<div class="top"><h1 class="logo"><img src="logo-${lum(pal().bg) < .2 ? 'white' : 'navy'}.svg" width="1500" height="214" alt="Bible Bookcase"></h1><div class="icons">${settingsButton}</div></div>
    <div class="progress"><p>${n ? `<b>${booksRead()} of 66 books</b>, ${n.toLocaleString('en-US')} of ${TOTAL.toLocaleString('en-US')} chapters read` : 'Read every word, in any order, at any pace. Tap a book, then tap each chapter you’ve read.'}</p>${n ? shareButton('Share my progress') : ''}</div>
    <div class="shelves">${SHELVES.map((s, i) => `<section style="${vars(i)}" aria-label="${s.name}">
      <div class="books">${s.ids.map(id => {
        const b = BOOKS[id], d = done(id);
        return `<a class="spine${d ? ' done' : ''}" href="#/book/${id}" style="flex-grow:${(s.ids.length > 5 ? 1 + b.n / 600 : grow(id)).toFixed(2)}" aria-label="${b.name}, ${d ? 'finished' : `${got(id)} of ${b.n} chapters read`}">${d ? '' : `<i style="height:${got(id) / b.n * 100}%"></i>`}<span>${b.name}</span></a>`;
      }).join('')}</div>
      <div class="lip"><b>${s.name}</b><span>${s.ids.filter(done).length} of ${s.ids.length}${allDone(GROUPS[i].ids) ? `<a class="lipshare" href="#/share/${GROUPS[i].id}" aria-label="Share ${GROUPS[i].name}">${ICON}</a>` : ''}</span></div></section>`).join('')}</div>`;
  fitNames(); readyShare('');
}

// Every shelf is the same height: just tall enough for the longest name in the Bible, spelled out.
// Books vary a little, as real ones do, but never so much that a name doesn't fit.
const ruler = document.createElement('canvas').getContext('2d');
function fitNames() {
  ruler.font = '800 15px "Alegreya Sans",sans-serif';
  const need = id => Math.ceil(ruler.measureText(BOOKS[id].name).width) + 18;
  const tallest = Math.max(...ALL.map(need));
  view.querySelectorAll('.spine').forEach((el, i) => { el.style.height = Math.max(need(ALL[i]), tallest - (134 - spineHeight(ALL[i]))) + 'px'; });
  $('.shelves').style.setProperty('--tall', tallest + 'px');
}
if (document.fonts) Promise.all([document.fonts.load('800 15px "Alegreya Sans"'), document.fonts.ready]).then(() => { if (last === 'shelf') fitNames(); }).catch(() => {});

// ---------- next and previous book ----------
const beside = (id, step) => ALL[ALL.indexOf(id) + step];
const CHEVRON = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
function arrows(id) {
  const p = beside(id, -1), n = beside(id, 1);
  return `<div class="turn">${p ? `<button data-turn="-1" aria-label="Previous book, ${BOOKS[p].name}">${CHEVRON('M15 5l-7 7 7 7')}${BOOKS[p].name}</button>` : '<span></span>'}${n ? `<button data-turn="1" aria-label="Next book, ${BOOKS[n].name}">${BOOKS[n].name}${CHEVRON('M9 5l7 7-7 7')}</button>` : ''}</div>`;
}
let slide = 0, swiped = 0, touch = null;
function turn(step) {
  const id = location.hash.split('/')[2], to = BOOKS[id] && beside(id, step); if (!to) return;
  slide = step;
  location.replace('#/book/' + to); // so Back still goes to the bookcase, not through every book
}
view.addEventListener('click', e => {
  if (Date.now() - swiped < 400) { e.preventDefault(); e.stopPropagation(); return; }
  const b = e.target.closest('[data-turn]'); if (b) turn(+b.dataset.turn);
}, true);
view.addEventListener('touchstart', e => {
  const t = e.touches[0];
  // Leave the screen edges alone: phones use those for their own back gesture.
  touch = e.touches.length === 1 && t.clientX > 24 && t.clientX < innerWidth - 24 && !e.target.closest('select') ? { x: t.clientX, y: t.clientY, at: Date.now() } : null;
}, { passive: true });
view.addEventListener('touchcancel', () => { touch = null; });
view.addEventListener('touchend', e => {
  if (!touch) return;
  const t = e.changedTouches[0], dx = t.clientX - touch.x, dy = t.clientY - touch.y, ms = Date.now() - touch.at; touch = null;
  if (ms > 800 || Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.8 || !BOOKS[location.hash.split('/')[2]]) return;
  swiped = Date.now(); turn(dx < 0 ? 1 : -1);
}, { passive: true });

const yvLink = (id, c) => `https://www.bible.com/bible/${state.version}/${id}.${c}.${VERSIONS.find(v => v[0] === state.version)[1]}`;

function bookScreen(id) {
  const b = BOOKS[id];
  view.innerHTML = `<div class="page${slide ? (slide > 0 ? ' fromright' : ' fromleft') : ''}">
    <div style="${vars(b.shelf)}">
    <div class="top bar">${backArrow}<div class="head"><h1>${b.name}</h1><p id="count"></p></div>${shareButton(`Share ${b.name}`)}</div>
    <div class="grid" role="group" aria-label="Chapters read">${Array.from({ length: b.n }, (_, i) => `<button class="ch" data-c="${i + 1}" aria-label="Chapter ${i + 1}">${i + 1}</button>`).join('')}</div>
    <div class="yv"><label for="yvc">Read in the YouVersion Bible app</label>
      <select id="yvc">${Array.from({ length: b.n }, (_, i) => `<option value="${i + 1}">${id === 'PSA' ? 'Psalm' : 'Chapter'} ${i + 1}</option>`).join('')}</select>
      <a class="btn main" id="yv" target="_blank" rel="noopener">Open in YouVersion</a></div>
    </div><button id="whole"></button></div>${arrows(id)}`;
  slide = 0;
  const sel = $('#yvc'), link = () => { $('#yv').href = yvLink(id, sel.value); };
  const refresh = () => {
    const read = new Set(state.read[id] || []);
    view.querySelectorAll('.ch').forEach(x => x.setAttribute('aria-pressed', read.has(+x.dataset.c)));
    $('#count').textContent = done(id) ? `You’ve read ${b.n === 1 ? 'the whole book' : `all ${b.n} chapters`}` : `${read.size} of ${plural(b.n, 'chapter')} read`;
    $('#whole').textContent = done(id) ? 'Clear this book' : 'Mark the whole book read';
    let next = 1; while (read.has(next) && next < b.n) next++;
    sel.value = read.has(next) ? 1 : next; link(); readyShare(id);
  };
  const change = (list, undoable) => {
    clearTimeout(celebrateTimer);
    const before = state.read[id] || [], was = [id, ...GROUPS.map(g => g.id)].filter(isDone);
    if (list.length) state.read[id] = list; else delete state.read[id];
    save(); refresh();
    const fresh = [id, ...GROUPS.map(g => g.id)].filter(x => isDone(x) && !was.includes(x));
    if (fresh.length) {
      hidePraise();
      celebrate = true; alsoFinished = fresh.at(-1) === id ? '' : fresh.at(-1);
      celebrateTimer = setTimeout(() => { location.hash = '#/share/' + id; }, 550);
    } else if (list.length > before.length) praise(b.shelf);
    else hidePraise();
    if (undoable) toast(`${b.name} cleared`, 'Undo', () => { state.read[id] = before; save(); if (location.hash === '#/book/' + id) refresh(); else route(); });
  };
  view.querySelector('.grid').onclick = e => {
    const c = +(e.target.closest('.ch') || { dataset: {} }).dataset.c; if (!c) return;
    const s = new Set(state.read[id] || []); s.has(c) ? s.delete(c) : s.add(c);
    change([...s].sort((x, y) => x - y));
  };
  $('#whole').onclick = () => done(id) ? change([], true) : change(Array.from({ length: b.n }, (_, i) => i + 1));
  sel.onchange = link; refresh();
}

const group = id => GROUPS.find(g => g.id === id);
const isDone = id => BOOKS[id] ? done(id) : !!group(id) && allDone(group(id).ids);
const label = id => BOOKS[id] ? BOOKS[id].name : group(id).name;
// Shared pictures speak as the reader: "I finished the book of Genesis", "I finished the Gospels".
const lead = id => BOOKS[id] ? 'I finished the book of' : 'I finished';

// Shown when a book or group is finished, and from a finished shelf.
async function finishScreen(id) {
  const party = celebrate, also = party ? alsoFinished : ''; celebrate = false;
  view.innerHTML = `<div class="top bar">${backArrow}<h1>You finished ${label(id)}</h1>${shareButton('Share this picture')}</div>
    <img alt="" id="pic"${party ? ' class="new"' : ''}>${also ? `<div class="row"><a class="btn main" href="#/share/${also}">You also finished ${label(also)}</a></div>` : ''}${BOOKS[id] ? arrows(id) : ''}`;
  readyShare(id);
  const file = await picture; if (!$('#pic') || current !== id) return;
  const img = $('#pic'), url = URL.createObjectURL(file);
  img.onload = () => URL.revokeObjectURL(url);
  img.alt = `${lead(id)} ${label(id)}${BOOK_VERSES[id] ? '. ' + BOOK_VERSES[id][1] + ' ' + BOOK_VERSES[id][0] : ''}`; img.src = url;
}

// ---------- sharing: one button per page, and it shares that page ----------
const ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M7 11H5v10h14V11h-2"/></svg>';
const COG = '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M10.2 4.8L10.4 1.7L13.6 1.7L13.8 4.8L15.8 5.7L18.1 3.6L20.4 5.9L18.3 8.2L19.2 10.2L22.3 10.4L22.3 13.6L19.2 13.8L18.3 15.8L20.4 18.1L18.1 20.4L15.8 18.3L13.8 19.2L13.6 22.3L10.4 22.3L10.2 19.2L8.2 18.3L5.9 20.4L3.6 18.1L5.7 15.8L4.8 13.8L1.7 13.6L1.7 10.4L4.8 10.2L5.7 8.2L3.6 5.9L5.9 3.6L8.2 5.7Z"/><circle cx="12" cy="12" r="3.2"/></svg>';
const settingsButton = `<a class="icon" href="#/settings" aria-label="Settings" title="Settings">${COG}</a>`;
// Every page except the bookcase starts with this. A phone's Home Screen app has no Back button of its own.
const backArrow = '<a class="icon back" href="#/" aria-label="Back to bookcase" title="Back to bookcase"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4.5M11 5l-7 7 7 7"/></svg></a>';
const shareButton = name => `<button class="icon share" aria-label="${name}" title="${name}">${ICON}</button>`;
let picture = null, current = '', pictureTimer, startPicture = null;
// The picture is made ahead of time, because phones only open the share menu right after a tap.
function readyShare(id) {
  clearTimeout(pictureTimer); current = id;
  let begin; const wait = new Promise(r => { begin = r; });
  picture = wait.then(() => makePicture(id)); picture.catch(() => {});
  startPicture = begin; pictureTimer = setTimeout(begin, BOOKS[id] ? 200 : 0);
}
async function makePicture(id) {
  try { await Promise.all(['800 40px "Alegreya"', '800 40px "Alegreya Sans"', '500 40px "Alegreya Sans"'].map(f => document.fonts.load(f))); } catch (e) { /* falls back to system fonts */ }
  const canvas = !id ? drawShelves() : isDone(id) ? drawFinished(id) : drawProgress(id);
  const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
  return new File([blob], `bible-bookcase${id ? '-' + label(id).toLowerCase().replace(/[^a-z0-9]+/g, '-') : ''}.png`, { type: 'image/png' });
}
async function sharePage() {
  startPicture();
  const file = await picture;
  const keep = msg => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); toast(msg); };
  if (!(navigator.canShare && navigator.canShare({ files: [file] }))) return keep('Picture saved to your downloads');
  try { await navigator.share({ files: [file] }); }
  catch (e) { if (e.name !== 'AbortError' && e.name !== 'InvalidStateError') keep('Sharing didn’t open, so the picture was saved instead'); }
}
view.addEventListener('click', e => { if (e.target.closest('.share')) sharePage(); });

// ---------- pictures ----------
const SERIF = '"Alegreya",Georgia,serif', SANS = '"Alegreya Sans",sans-serif';
function sheet(w, h, bg) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.textBaseline = 'alphabetic';
  return [c, x];
}
function spineRow(x, ids, left, base, width, height, look, maxW, center) {
  const gap = 5, sum = ids.reduce((s, i) => s + grow(i), 0), room = width - gap * (ids.length - 1);
  const ws = ids.map(i => Math.min(maxW, grow(i) / sum * room));
  let px = left + (center ? (width - ws.reduce((a, b) => a + b, 0) - gap * (ids.length - 1)) / 2 : 0);
  ids.forEach((id, k) => {
    const w = ws[k], h = height * spineHeight(id) / 134, L = look(id);
    x.save();
    x.beginPath(); x.roundRect ? x.roundRect(px, base - h, w, h, [6, 6, 0, 0]) : x.rect(px, base - h, w, h); x.clip();
    x.fillStyle = L.bg; x.fillRect(px, base - h, w, h);
    if (L.part) { x.fillStyle = L.part; x.fillRect(px, base - h * L.frac, w, h * L.frac); }
    x.fillStyle = L.fg;
    if (L.done) { x.globalAlpha = .75; x.fillRect(px, base - h + h * .045, w, Math.max(3, h * .015)); x.fillRect(px, base - h * .06, w, Math.max(3, h * .015)); x.globalAlpha = 1; }
    let size = Math.min(w * .72, height * .19);
    const font = () => { x.font = `${L.done ? 800 : 500} ${size}px ${SANS}`; };
    font(); const tw = x.measureText(BOOKS[id].name).width; if (tw > h * .82) { size *= h * .82 / tw; font(); }
    x.translate(px + w / 2, base - h / 2); x.rotate(Math.PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(BOOKS[id].name, 0, size * .04);
    x.restore(); px += w + gap;
  });
}
const colored = id => { const s = shades(BOOKS[id].shelf), d = done(id); return { bg: d ? s.full : s.tint, fg: d ? s.on : pal().ink, part: d ? '' : s.part, frac: got(id) / BOOKS[id].n, done: d }; };
const address = () => /^https?:$/.test(location.protocol) ? (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '') : 'smunden.github.io/bible-bookcase';
// The last line of every shared picture.
const invite = () => `Get your bookcase at ${address()}`;

function drawShelves() {
  const p = pal(), [c, x] = sheet(1080, 1920, p.bg), n = booksRead();
  x.fillStyle = p.ink; x.font = `800 88px ${SERIF}`;
  x.fillText(n === 66 ? 'All 66 books' : chaptersRead() ? `${n} of 66 books` : 'I’m reading the Bible', 60, 138);
  x.font = `500 40px ${SANS}`;
  x.fillText(`${chaptersRead().toLocaleString('en-US')} of ${TOTAL.toLocaleString('en-US')} chapters of the Bible read`, 60, 196);
  SHELVES.forEach((s, i) => {
    const base = 390 + i * 197;
    spineRow(x, s.ids, 64, base, 952, 160, colored, 270);
    x.fillStyle = p.ink; x.fillRect(60, base, 960, 9);
  });
  x.textAlign = 'center'; x.font = `500 32px ${SANS}`; x.fillText(invite(), 540, 1862);
  return c;
}
function wrap(x, text, width) {
  const lines = ['']; for (const w of text.split(' ')) { const t = (lines.at(-1) + ' ' + w).trim(); if (lines.at(-1) && x.measureText(t).width > width) lines.push(w); else lines[lines.length - 1] = t; } return lines;
}
function drawFinished(id) {
  const p = pal(), ids = BOOKS[id] ? [id] : group(id).ids, big = ids.length > 13;
  const color = p.colors[BOOKS[ids[0]].shelf], bg = big ? p.bg : color, fg = big ? p.ink : on(color);
  const [c, x] = sheet(1080, 1350, bg);
  x.fillStyle = fg; x.font = `500 58px ${SANS}`; x.fillText(lead(id), 80, 150);
  let size = 170, lines; const name = label(id).replace(/^(\d) /, "$1\u00a0"), maxLines = big ? 2 : 3, maxH = big ? 230 : 340;
  do { size -= 4; x.font = `800 ${size}px ${SERIF}`; lines = wrap(x, name, 920); }
  while (size > 50 && (lines.length > maxLines || lines.length * size > maxH || lines.some(l => x.measureText(l).width > 920)));
  let y = 150 + size * .98; for (const l of lines) { x.fillText(l, 74, y); y += size; }
  const ch = ids.reduce((s, b) => s + BOOKS[b].n, 0);
  x.font = `500 44px ${SANS}`; x.fillText(ids.length > 1 ? `${ids.length} books, ${plural(ch, 'chapter')}` : plural(ch, 'chapter'), 80, y - size + 84);
  const top = y - size + 130, floor = 1225;
  if (big) {
    const shelves = SHELVES.filter(s => ids.includes(s.ids[0])), step = (floor - top) / shelves.length;
    shelves.forEach((s, i) => { const b = top + step * (i + 1); spineRow(x, s.ids.filter(i => ids.includes(i)), 84, b, 912, step - 24, colored, 270); x.fillStyle = fg; x.fillRect(80, b, 920, 7); });
  } else if (BOOKS[id]) {
    // One book on the shelf, with its verse beside it.
    const tall = Math.min(floor - top, 620), [ref, text] = BOOK_VERSES[id];
    spineRow(x, ids, 80, floor, 190, tall, () => ({ bg: fg, fg: contrast(fg, color) >= 4.5 ? color : on(fg), done: true }), 190);
    let v = 58, rows; do { v -= 2; x.font = `500 ${v}px ${SANS}`; rows = wrap(x, text, 670); } while (v > 26 && rows.length * v * 1.28 > tall - 90);
    x.fillStyle = fg; let vy = floor - 86 - (rows.length - 1) * v * 1.28;
    for (const l of rows) { x.fillText(l, 320, vy); vy += v * 1.28; }
    x.font = `800 40px ${SANS}`; x.fillText(ref, 320, floor - 24);
    x.fillRect(80, floor, 920, 12);
  } else {
    spineRow(x, ids, 90, floor, 900, Math.min(floor - top, ids.length > 1 ? 560 : 620), () => ({ bg: fg, fg: contrast(fg, color) >= 4.5 ? color : on(fg), done: true }), 190, true);
    x.fillStyle = fg; x.fillRect(80, floor, 920, 12);
  }
  x.fillStyle = fg; x.textAlign = 'center'; x.font = `500 32px ${SANS}`; x.fillText(invite(), 540, 1300);
  return c;
}

// A book that's still in progress: its chapters, colored in as far as they've been read.
function drawProgress(id) {
  const p = pal(), b = BOOKS[id], k = shades(b.shelf), n = got(id), read = new Set(state.read[id] || []);
  const [c, x] = sheet(1080, 1350, p.bg);
  x.fillStyle = k.full; x.fillRect(0, 0, 1080, 28);
  x.fillStyle = p.ink; x.font = `500 58px ${SANS}`; x.fillText(n ? 'I’m reading the book of' : 'I’m starting the book of', 80, 150);
  let size = 154; do { size -= 4; x.font = `800 ${size}px ${SERIF}`; } while (x.measureText(b.name).width > 920);
  x.fillText(b.name, 76, 158 + size);
  x.font = `500 44px ${SANS}`; x.fillText(n ? `${n} of ${plural(b.n, 'chapter')} read` : plural(b.n, 'chapter'), 80, 238 + size);
  const top = 296 + size, H = 1235 - top; let cell = 0, cols = 1;
  for (let k2 = 1; k2 <= 15; k2++) { const w = Math.min(920 / k2, H / Math.ceil(b.n / k2), 190); if (w > cell) { cell = w; cols = k2; } }
  const gap = Math.max(5, cell * .09); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < b.n; i++) {
    const w = cell - gap, l = 80 + i % cols * cell, t = top + Math.floor(i / cols) * cell, d = read.has(i + 1);
    x.fillStyle = d ? k.full : k.tint; x.beginPath(); x.roundRect ? x.roundRect(l, t, w, w, w * .1) : x.rect(l, t, w, w); x.fill();
    x.fillStyle = d ? k.on : p.ink; x.font = `${d ? 800 : 500} ${w * .42}px ${SANS}`; x.fillText(i + 1, l + w / 2, t + w * .53);
  }
  x.textBaseline = 'alphabetic'; x.fillStyle = p.ink; x.font = `500 32px ${SANS}`; x.fillText(invite(), 540, 1300);
  return c;
}

// ---------- settings ----------
function settingsScreen() {
  view.innerHTML = `<div class="top bar">${backArrow}<h1>Settings</h1></div>
    <h2>Colors</h2><div class="pals">${Object.entries(PALETTES).map(([k, [name, bg, ink, c]]) => `<button class="pal" data-p="${k}" aria-pressed="${k === state.palette}" style="background:${bg};color:${ink}"><div>${c.split(' ').map((h, i) => `<i style="background:${h};height:${72 + i * 5 % 4 * 9}%"></i>`).join('')}</div>${name}</button>`).join('')}</div>
    <h2>Bible translation</h2><p id="vl">YouVersion links open in this translation.</p>
    <div class="row"><select id="ver" aria-labelledby="vl">${VERSIONS.map(([v, n]) => `<option value="${v}"${v === state.version ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <h2>Tell a friend</h2><p>They’ll get their own bookcase. Nobody can see your reading unless you share a picture.</p>
    <div class="row"><button id="tell">Share the app link</button></div>
    <h2>Put it on your phone</h2><p>On iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android, open it in Chrome, tap the menu, then Add to Home screen. Do this before you start marking chapters, because the Home Screen copy can keep its own separate progress.</p>
    <h2>Backup</h2><p>Your reading is saved only on this device. Save a backup file now and then, or use one to move to a new phone. Restoring adds the backup’s chapters to what’s already here.</p>
    <div class="row"><button id="out">Save a backup</button><button id="in">Restore a backup</button><input type="file" id="file" accept=".json,application/json" hidden></div>
    <h2>About the verses</h2><p>The verses that appear when you mark a chapter or finish a book are from the Berean Standard Bible.</p>
    <h2>Start over</h2><p>This clears every chapter you’ve marked on this device.</p>
    <div class="row"><button id="wipe">Clear all my reading</button></div>`;
  view.querySelector('.pals').onclick = e => {
    const b = e.target.closest('.pal'); if (!b) return;
    state.palette = b.dataset.p; save(); paint();
    view.querySelectorAll('.pal').forEach(x => x.setAttribute('aria-pressed', x === b));
  };
  $('#ver').onchange = e => { state.version = e.target.value; save(); };
  $('#out').onclick = async () => {
    const f = new File([JSON.stringify({ app: 'bible-track', read: state.read, palette: state.palette, version: state.version })], 'bible-bookcase-backup.json', { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click();
    toast('Backup saved to your downloads');
  };
  $('#in').onclick = () => $('#file').click();
  $('#file').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    e.target.value = '';
    try {
      const d = JSON.parse(await f.text()); if (d.app !== 'bible-track') throw 0;
      const add = clean(d.read), old = chaptersRead();
      for (const id in add) state.read[id] = [...new Set([...(state.read[id] || []), ...add[id]])].sort((a, b) => a - b);
      save(); toast(`Backup restored, ${plural(chaptersRead() - old, 'chapter')} added`);
    } catch (err) { toast('That file isn’t a Bible Bookcase backup. Choose the file named bible-bookcase-backup.'); }
  };
  $('#tell').onclick = () => {
    const url = location.href.split('#')[0];
    if (navigator.share) navigator.share({ title: 'Bible Bookcase', url }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('Link copied'), () => toast(url));
    else toast(url);
  };
  $('#wipe').onclick = () => {
    if (!chaptersRead()) return toast('There’s nothing marked yet');
    const old = state.read; state.read = {}; save();
    toast('All reading cleared', 'Undo', () => { state.read = old; save(); route(); });
  };
}

let toastTimer;
function toast(msg, action, fn) {
  const t = $('#toast'); t.textContent = ''; const s = document.createElement('span'); s.textContent = msg; t.append(s);
  if (action) { const b = document.createElement('button'); b.textContent = action; b.onclick = () => { t.classList.remove('on'); fn(); }; t.append(b); }
  t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), action ? 10000 : 4500);
}

// ---------- well done ----------
// Verses come up in a shuffled order, and all of them are used before any repeats.
let praiseTimer, praisedAt = 0;
function praise(shelf) {
  const box = $('#praise'), showing = box.classList.contains('on');
  clearTimeout(praiseTimer);
  // Marking several chapters quickly keeps the same verse up instead of flashing through them.
  if (!showing || Date.now() - praisedAt > 2500) {
    if (!state.queue.length) {
      state.queue = VERSES.map((_, i) => i);
      for (let i = state.queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [state.queue[i], state.queue[j]] = [state.queue[j], state.queue[i]]; }
    }
    const [ref, text] = VERSES[state.queue.pop()]; save();
    box.style.cssText = vars(shelf);
    box.innerHTML = '<b></b><span></span><i></i>';
    box.children[0].textContent = 'Well done!'; box.children[1].textContent = text; box.children[2].textContent = ref;
    praisedAt = Date.now();
  }
  $('#toast').classList.remove('on'); box.classList.add('on');
  praiseTimer = setTimeout(hidePraise, 5000 + box.textContent.length * 35);
}
function hidePraise() { clearTimeout(praiseTimer); $('#praise').classList.remove('on'); }
$('#praise').onclick = hidePraise;

// ---------- moving around ----------
let shelfScroll = 0, last = '';
addEventListener('scroll', () => { if (last === 'shelf') shelfScroll = scrollY; }, { passive: true });
function route() {
  hidePraise();
  clearTimeout(celebrateTimer);
  const [, page, id] = location.hash.split('/');
  last = '';
  if (page === 'book' && BOOKS[id]) bookScreen(id);
  else if (page === 'share' && isDone(id)) finishScreen(id);
  else if (page === 'settings') settingsScreen();
  else { shelfScreen(); last = 'shelf'; }
  document.body.className = last ? 'home' : BOOKS[id] ? 'inbook' : 'sub';
  if (last) fitNames();
  scrollTo(0, last ? shelfScroll : 0);
}
addEventListener('hashchange', () => { route(); view.focus({ preventScroll: true }); });
addEventListener('storage', e => { if (e.key === KEY) { load(); paint(); route(); } });
load(); paint(); route();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
