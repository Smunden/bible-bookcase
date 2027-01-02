'use strict';
/* Bible Bookcase. The only Bible text here is the short list in BOOK_VERSES; chapters open in YouVersion. */

// ---------- books ----------
// The bookcase matches the books in the chosen translation: 66 or 73.
const STANDARD = [
  ['Law', 'GEN Genesis 50|EXO Exodus 40|LEV Leviticus 27|NUM Numbers 36|DEU Deuteronomy 34'],
  ['History', 'JOS Joshua 24|JDG Judges 21|RUT Ruth 4|1SA 1 Samuel 31|2SA 2 Samuel 24|1KI 1 Kings 22|2KI 2 Kings 25|1CH 1 Chronicles 29|2CH 2 Chronicles 36|EZR Ezra 10|NEH Nehemiah 13|EST Esther 10'],
  ['Poetry and wisdom', 'JOB Job 42|PSA Psalms 150|PRO Proverbs 31|ECC Ecclesiastes 12|SNG Song of Songs 8'],
  ['Major prophets', 'ISA Isaiah 66|JER Jeremiah 52|LAM Lamentations 5|EZK Ezekiel 48|DAN Daniel 12'],
  ['Minor prophets', 'HOS Hosea 14|JOL Joel 3|AMO Amos 9|OBA Obadiah 1|JON Jonah 4|MIC Micah 7|NAM Nahum 3|HAB Habakkuk 3|ZEP Zephaniah 3|HAG Haggai 2|ZEC Zechariah 14|MAL Malachi 4'],
  ['Gospels and Acts', 'MAT Matthew 28|MRK Mark 16|LUK Luke 24|JHN John 21|ACT Acts 28'],
  ['Paul’s letters', 'ROM Romans 16|1CO 1 Corinthians 16|2CO 2 Corinthians 13|GAL Galatians 6|EPH Ephesians 6|PHP Philippians 4|COL Colossians 4|1TH 1 Thessalonians 5|2TH 2 Thessalonians 3|1TI 1 Timothy 6|2TI 2 Timothy 4|TIT Titus 3|PHM Philemon 1'],
  ['General letters and Revelation', 'HEB Hebrews 13|JAS James 5|1PE 1 Peter 5|2PE 2 Peter 3|1JN 1 John 5|2JN 2 John 1|3JN 3 John 1|JUD Jude 1|REV Revelation 22'],
];
// What changes for a Catholic translation: these shelves, in the order Catholic Bibles use. Esther's 11th square is its chapters A to F.
const CATHOLIC = {
  1: 'JOS Joshua 24|JDG Judges 21|RUT Ruth 4|1SA 1 Samuel 31|2SA 2 Samuel 24|1KI 1 Kings 22|2KI 2 Kings 25|1CH 1 Chronicles 29|2CH 2 Chronicles 36|EZR Ezra 10|NEH Nehemiah 13|TOB Tobit 14|JDT Judith 16|EST Esther 11|1MA 1 Maccabees 16|2MA 2 Maccabees 15',
  2: 'JOB Job 42|PSA Psalms 150|PRO Proverbs 31|ECC Ecclesiastes 12|SNG Song of Songs 8|WIS Wisdom 19|SIR Sirach 51',
  3: 'ISA Isaiah 66|JER Jeremiah 52|LAM Lamentations 5|BAR Baruch 6|EZK Ezekiel 48|DAN Daniel 14',
};
// The New American Bible divides Joel into 4 chapters and Malachi into 3. The words are the same.
const NAB_COUNTS = { JOL: 4, MAL: 3 };
// Every chapter that any translation has, so nothing saved is thrown away when someone switches.
const MOST = {};
const shelfBooks = s => s.split('|').map(x => { const m = x.match(/^(\S+) (.+) (\d+)$/); return { id: m[1], name: m[2], n: +m[3] }; });
[...STANDARD.map(s => s[1]), ...Object.values(CATHOLIC)].forEach(s => shelfBooks(s).forEach(b => { MOST[b.id] = Math.max(MOST[b.id] || 0, b.n, NAB_COUNTS[b.id] || 0); }));

let BOOKS, SHELVES, ALL, GROUPS, TOTAL, BADGES, catholic = false, nab = false;
function buildBookcase(kind) { // '' for the standard 66, or 'nrsv' or 'nab'
  catholic = !!kind; nab = kind === 'nab'; BOOKS = {};
  SHELVES = STANDARD.map(([name, s], shelf) => ({ name, ids: shelfBooks(catholic && CATHOLIC[shelf] || s).map(b => {
    if (nab && NAB_COUNTS[b.id]) b.n = NAB_COUNTS[b.id];
    BOOKS[b.id] = { ...b, shelf }; return b.id;
  }) }));
  ALL = Object.keys(BOOKS);
  const at = i => SHELVES[i].ids;
  // Smallest to largest: finishing a chapter celebrates the largest one it completes.
  GROUPS = [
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
  TOTAL = ALL.reduce((s, b) => s + BOOKS[b].n, 0);
  BADGES = [...ALL, ...GROUPS.map(g => g.id).filter(id => id !== 'prophets')];
}
buildBookcase('');

// ---------- colors: one per shelf ----------
const PALETTES = {
  // Shown three across in Settings: light themes first, then dark.
  glass:   ['Esther', '#EEF1F7', '#1B2340', '#2447B5 #B3203F #E9A21B #0E7C5A #6B3FA0 #1590A6 #D9527E #DB6524'],
  galilee: ['Junia', '#E6F1F3', '#0F3440', '#0B5C7A #2E7D78 #D9B65C #3C6FA8 #58B0BF #16425B #7FC2B0 #1A7894'],
  sunrise: ['Moses', '#FDEBE8', '#4A1F2E', '#8E3B6F #E4572E #F5BE41 #C73E5C #F29335 #5D3A74 #EE7A7A #B5483A'],
  pastel:  ['Thomas', '#FFFBEF', '#4B3820', '#F8D568 #F9B384 #FBE59A #F5A05F #F3C246 #FFCDA0 #D9DF9C #F6AC94'],
  lydia:   ['Lydia', '#F5F0FB', '#33204A', '#5B2A86 #B565C4 #D9A441 #7E57C2 #9C2F74 #4A4FA0 #C98BD0 #7A3E9D'],
  night:   ['Magdalene', '#141B34', '#E9ECFA', '#F3C969 #7EA8F0 #B79CEB #6FD0C5 #F090A8 #F5A66B #9AD48A #D4D9F2'],
  zacchaeus: ['Zacchaeus', '#1D2227', '#EAEFF3', '#8DB3DA #C3CBD3 #6D9AC6 #A3B4C4 #7EADC0 #DAE2E9 #95A3CB #9BA6B0'],
  nicodemus: ['Nicodemus', '#261A2C', '#F3EAF0', '#F2B25C #C7CBE0 #E0809A #B59BE0 #E9D9A8 #8FB3D9 #D99A7A #93C9B8'],
  naomi:   ['Naomi', '#2B1B14', '#F8EFE6', '#E2505A #AEB03C #C9713B #3DB37C #2FBFD0 #D752A3 #D6E34F #9C5FE8'],
};
// YouVersion's number, abbreviation, full name and, for Catholic translations, which bookcase it uses.
const VERSIONS = [
  ['111', 'NIV', 'New International Version'], ['59', 'ESV', 'English Standard Version'], ['1', 'KJV', 'King James Version'],
  ['114', 'NKJV', 'New King James Version'], ['116', 'NLT', 'New Living Translation'], ['1713', 'CSB', 'Christian Standard Bible'],
  ['463', 'NABRE', 'New American Bible, Revised Edition', 'nab'], ['2015', 'NRSV-CI', 'New Revised Standard Version Catholic Interconfessional', 'nrsv'],
];
const kindOf = v => (VERSIONS.find(x => x[0] === v) || [])[3] || '';

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v * t + rgb(b)[i] * (1 - t)).toString(16).padStart(2, '0')).join('');
const lum = h => rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const on = c => contrast(c, '#FFFFFF') >= contrast(c, '#10162B') ? '#FFFFFF' : '#10162B';
const pal = () => { const [name, bg, ink, c] = PALETTES[state.palette]; return { name, bg, ink, colors: c.split(' ') }; };
const shades = shelf => { const p = pal(), c = p.colors[shelf]; const soft = state.palette === 'pastel'; /* pale colors need a stronger tint to show */ return { tint: mix(c, p.bg, soft ? .36 : .16), part: mix(c, p.bg, soft ? .66 : .42), full: c, on: on(c) }; };
const vars = shelf => { const s = shades(shelf); return `--tint:${s.tint};--part:${s.part};--full:${s.full};--on:${s.on}`; };

// Shown when a book is finished: one well-known verse from each. Berean Standard Bible, public domain.
// Seven of the books aren't in that translation, so theirs are from the World English Bible, also public domain.
const BOOK_VERSES = {
  "TOB": ["Tobit 4:19", "Bless the Lord your God at all times, and ask of him that your ways may be made straight, and that all your paths and counsels may prosper."],
  "JDT": ["Judith 9:11", "You are a helper of the oppressed, a helper of the weak, a protector of the forsaken, a savior of those who are without hope."],
  "1MA": ["1 Maccabees 3:19", "Victory in battle stands not in the multitude of an army, but strength is from heaven."],
  "2MA": ["2 Maccabees 8:18", "“For they,” he said, “trust their weapons and daring deeds, but we trust in the almighty God.”"],
  "WIS": ["Wisdom 6:12", "Wisdom is radiant and doesn’t fade away; and is easily seen by those who love her, and found by those who seek her."],
  "SIR": ["Sirach 6:14", "A faithful friend is a strong defense. He who has found him has found a treasure."],
  "BAR": ["Baruch 3:34", "The stars shone in their watches, and were glad. When he called them, they said, “Here we are.” They shone with gladness to him who made them."],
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

// ---------- logo ----------
// The first three books take the palette's colors; the last one and the shelf stay white.
// Preferred shelves come first (they give Esther the original logo), skipping any color that
// wouldn't show against the square or would blend in with the white book.
const LOGO = `<g transform="translate(0.0 0.0) scale(0.41797)"><rect width="512" height="512" rx="112" fill="var(--logotile)"/><rect x="121.0" y="150.0" width="58.0" height="250.0" rx="8.0" fill="var(--logo1)"/><rect x="191.0" y="115.0" width="58.0" height="285.0" rx="8.0" fill="var(--logo2)"/><rect x="261.0" y="165.0" width="58.0" height="235.0" rx="8.0" fill="var(--logo3)"/><rect x="331.0" y="130.0" width="58.0" height="270.0" rx="8.0" fill="#EEF1F7"/><rect x="105.0" y="400.0" width="300.0" height="16.0" rx="4.0" fill="#EEF1F7"/></g><g transform="translate(254.0 171.8)"><path transform="scale(0.20000)" fill="var(--logotext)" d="M543.6 -172.8L540.2 -146.2L533.5 -121.8L523.4 -99.6L509.9 -79.7L493.1 -61.9L472.9 -46.4L449.3 -33.1L407.7 -16.7L375.8 -8.2L340.6 -1.5L302.1 3.2L260.2 6.1L215.0 7.0L145.8 6.1L0.0 -0.0L10.0 -190.0L0.0 -647.0L289.0 -648.0L319.4 -647.1L347.9 -644.5L387.0 -637.4L421.7 -626.3L451.9 -611.4L477.4 -592.6L491.4 -578.1L502.8 -562.0L515.1 -534.9L520.2 -514.9L522.7 -493.4L522.5 -467.9L519.7 -447.8L514.7 -428.6L507.3 -410.5L497.5 -393.5L485.5 -377.8L471.5 -363.5L455.4 -350.8L424.0 -333.0L457.2 -321.3L484.7 -306.7L501.7 -293.9L519.4 -274.3L529.5 -257.5L538.8 -231.9L543.4 -202.8ZM341.0 -195.0L339.9 -207.4L337.6 -215.8L329.4 -230.0L315.8 -241.5L292.2 -253.1L284.0 -256.0L187.0 -254.0L186.0 -210.0L189.0 -129.0L258.8 -125.1L284.9 -128.3L302.6 -134.2L320.7 -145.7L331.3 -157.9L338.0 -172.8ZM245.4 -513.3L194.0 -515.0L190.0 -383.0L265.0 -380.0L279.8 -385.8L294.8 -394.9L304.1 -403.6L311.0 -413.9L315.8 -426.2L317.9 -436.9L319.0 -453.0L317.9 -467.0L314.5 -479.1L308.9 -489.1L303.9 -494.7L294.5 -501.5L277.0 -508.1Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M614.0 -461.0L808.0 -474.0L799.0 -210.0L807.0 -0.0L612.0 -0.0L621.0 -190.0ZM806.9 -626.2L804.8 -607.2L800.2 -590.0L790.3 -569.9L780.0 -557.0L767.5 -546.3L753.2 -538.1L737.0 -532.6L719.0 -529.6L699.5 -529.1L675.9 -532.1L660.6 -537.0L643.3 -547.0L632.7 -557.1L621.9 -573.7L615.1 -593.9L612.5 -611.3L612.6 -637.3L615.5 -655.7L623.4 -677.4L632.2 -691.6L647.8 -707.4L661.6 -716.4L682.9 -724.4L701.0 -727.4L720.2 -727.9L742.9 -724.8L762.5 -717.7L778.9 -706.4L791.9 -691.4L800.9 -673.0L805.9 -651.4Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M1372.7 -230.3L1370.0 -196.7L1364.7 -165.5L1351.8 -123.3L1339.8 -98.1L1325.2 -75.3L1308.0 -55.0L1288.4 -37.2L1255.4 -15.7L1231.0 -4.8L1204.6 3.5L1161.3 10.6L1121.0 11.9L1083.9 8.8L1045.3 1.7L995.0 -13.0L913.0 12.0L896.0 -7.0L904.0 -190.0L897.0 -689.0L1091.0 -702.0L1085.0 -404.0L1090.0 -404.0L1115.0 -430.5L1141.9 -453.0L1163.4 -467.1L1186.0 -479.0L1210.4 -477.7L1233.1 -474.0L1264.4 -463.6L1283.2 -453.6L1300.5 -441.0L1323.5 -417.5L1336.6 -399.0L1352.5 -367.6L1360.6 -344.4L1369.0 -305.9L1372.7 -263.2ZM1189.9 -224.7L1187.9 -252.7L1181.6 -281.0L1173.5 -298.5L1162.6 -311.5L1148.6 -320.1L1136.2 -323.8L1126.9 -324.9L1105.2 -323.0L1084.0 -314.0L1082.0 -215.0L1083.0 -114.0L1109.5 -108.5L1133.2 -109.1L1149.8 -114.1L1157.0 -118.1L1166.5 -126.0L1176.8 -140.2L1184.1 -160.0L1188.5 -185.6Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M1617.0 -210.0L1625.0 -0.0L1430.0 -0.0L1439.0 -190.0L1432.0 -689.0L1626.0 -702.0Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M1863.0 -194.0L1871.5 -171.4L1878.5 -160.0L1887.0 -150.4L1904.5 -138.1L1917.3 -132.8L1931.8 -129.0L1959.8 -126.1L1997.7 -128.0L2047.6 -136.3L2109.0 -151.0L2123.0 -141.0L2093.0 -9.0L2048.8 1.3L2006.3 8.1L1965.7 11.6L1928.6 11.7L1895.4 9.0L1864.4 3.6L1835.6 -4.5L1809.1 -15.3L1784.8 -28.7L1762.7 -44.9L1734.1 -73.9L1718.5 -95.8L1700.4 -132.5L1691.9 -159.5L1686.2 -188.6L1683.4 -219.7L1684.3 -267.9L1688.4 -297.7L1699.5 -338.8L1710.3 -363.6L1731.5 -397.1L1749.0 -417.0L1768.9 -434.5L1802.4 -455.7L1840.4 -470.9L1868.3 -477.6L1913.8 -482.7L1957.4 -481.9L1995.0 -476.4L2028.6 -466.0L2058.1 -450.9L2083.5 -431.0L2104.4 -406.8L2120.2 -378.9L2131.0 -347.2L2135.5 -324.0L2137.7 -299.1L2137.9 -277.3L2136.0 -250.1L2132.0 -221.0L2111.0 -196.0ZM1972.8 -313.3L1970.9 -326.3L1967.3 -337.1L1961.8 -345.8L1954.4 -352.2L1945.2 -356.6L1934.2 -358.7L1913.2 -357.6L1894.2 -349.9L1879.2 -335.8L1868.1 -315.2L1861.0 -288.0L1971.0 -292.0Z"/></g><g transform="translate(727.6 171.8)"><path transform="scale(0.20000)" fill="var(--logotext)" d="M543.6 -172.8L540.2 -146.2L533.5 -121.8L523.4 -99.6L509.9 -79.7L493.1 -61.9L472.9 -46.4L449.3 -33.1L407.7 -16.7L375.8 -8.2L340.6 -1.5L302.1 3.2L260.2 6.1L215.0 7.0L145.8 6.1L0.0 -0.0L10.0 -190.0L0.0 -647.0L289.0 -648.0L319.4 -647.1L347.9 -644.5L387.0 -637.4L421.7 -626.3L451.9 -611.4L477.4 -592.6L491.4 -578.1L502.8 -562.0L515.1 -534.9L520.2 -514.9L522.7 -493.4L522.5 -467.9L519.7 -447.8L514.7 -428.6L507.3 -410.5L497.5 -393.5L485.5 -377.8L471.5 -363.5L455.4 -350.8L424.0 -333.0L457.2 -321.3L484.7 -306.7L501.7 -293.9L519.4 -274.3L529.5 -257.5L538.8 -231.9L543.4 -202.8ZM341.0 -195.0L339.9 -207.4L337.6 -215.8L329.4 -230.0L315.8 -241.5L292.2 -253.1L284.0 -256.0L187.0 -254.0L186.0 -210.0L189.0 -129.0L258.8 -125.1L284.9 -128.3L302.6 -134.2L320.7 -145.7L331.3 -157.9L338.0 -172.8ZM245.4 -513.3L194.0 -515.0L190.0 -383.0L265.0 -380.0L279.8 -385.8L294.8 -394.9L304.1 -403.6L311.0 -413.9L315.8 -426.2L317.9 -436.9L319.0 -453.0L317.9 -467.0L314.5 -479.1L308.9 -489.1L303.9 -494.7L294.5 -501.5L277.0 -508.1Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M1051.7 -229.0L1047.0 -179.0L1036.6 -134.6L1020.6 -96.0L999.0 -63.2L971.7 -36.1L939.1 -15.1L901.1 -0.0L857.7 9.0L809.0 12.0L778.1 10.8L749.5 7.1L710.8 -2.9L687.7 -12.6L667.0 -24.7L640.0 -47.5L624.9 -65.7L612.1 -86.1L597.2 -121.1L590.3 -147.3L585.6 -175.9L583.3 -206.7L583.3 -241.1L588.0 -291.6L594.3 -322.0L603.1 -349.9L621.0 -386.8L644.5 -418.0L663.3 -435.5L684.4 -450.3L708.0 -462.4L733.9 -471.9L777.3 -481.0L809.2 -483.7L841.7 -483.7L871.5 -481.2L899.0 -476.3L924.2 -469.0L947.3 -459.2L968.0 -447.0L986.6 -432.3L1002.9 -415.1L1016.8 -395.7L1028.4 -373.9L1037.8 -349.8L1044.7 -323.3L1049.4 -294.5L1051.7 -263.4ZM765.4 -283.6L766.1 -203.9L768.9 -170.9L773.7 -147.7L781.2 -131.3L791.7 -121.1L798.7 -117.8L809.8 -114.9L833.6 -114.6L844.4 -117.1L851.1 -120.5L856.3 -125.3L860.5 -132.2L866.0 -152.5L868.7 -189.2L868.6 -242.8L866.2 -286.5L862.2 -312.3L855.6 -331.0L846.2 -343.1L840.2 -347.1L830.4 -350.9L809.2 -353.0L790.4 -349.9L783.5 -346.5L778.0 -341.7L771.8 -330.7L767.6 -311.9Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M1548.7 -229.0L1544.0 -179.0L1533.6 -134.6L1517.6 -96.0L1496.0 -63.2L1468.7 -36.1L1436.1 -15.1L1398.1 -0.0L1354.7 9.0L1306.0 12.0L1275.1 10.8L1246.5 7.1L1207.8 -2.9L1184.7 -12.6L1164.0 -24.7L1137.0 -47.5L1121.9 -65.7L1109.1 -86.1L1098.6 -108.9L1090.5 -133.9L1082.6 -175.9L1080.3 -206.7L1080.3 -241.1L1085.0 -291.6L1091.3 -322.0L1100.1 -349.9L1118.0 -386.8L1141.5 -418.0L1160.3 -435.5L1181.4 -450.3L1205.0 -462.4L1230.9 -471.9L1274.3 -481.0L1306.2 -483.7L1338.7 -483.7L1368.5 -481.2L1396.0 -476.3L1421.2 -469.0L1444.3 -459.2L1465.0 -447.0L1483.6 -432.3L1499.9 -415.1L1513.8 -395.7L1525.4 -373.9L1534.8 -349.8L1541.7 -323.3L1546.4 -294.5L1548.7 -263.4ZM1262.4 -283.6L1263.1 -203.9L1265.9 -170.9L1270.7 -147.7L1278.2 -131.3L1288.7 -121.1L1298.2 -116.9L1306.8 -114.9L1330.6 -114.6L1339.4 -116.4L1348.1 -120.5L1353.3 -125.3L1357.5 -132.2L1363.0 -152.5L1365.7 -189.2L1365.6 -242.8L1363.2 -286.5L1359.2 -312.3L1352.6 -331.0L1343.2 -343.1L1337.2 -347.1L1327.4 -350.9L1306.2 -353.0L1287.4 -349.9L1280.5 -346.5L1275.0 -341.7L1268.8 -330.7L1264.6 -311.9Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M2097.0 -32.0L2096.0 -12.0L2065.7 -6.5L2004.4 2.2L1913.0 12.0L1893.0 2.0L1868.5 -44.6L1838.5 -107.8L1811.4 -172.0L1793.0 -221.0L1801.0 -0.0L1606.0 -0.0L1615.0 -190.0L1608.0 -689.0L1802.0 -702.0L1794.0 -274.0L1870.0 -416.0L1891.0 -472.0L2090.0 -472.0L1970.0 -263.0L2025.2 -157.2Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M2485.0 -460.0L2454.0 -312.0L2440.0 -305.0L2403.7 -318.6L2381.8 -324.4L2359.7 -325.9L2340.4 -322.6L2325.2 -314.6L2314.0 -301.8L2306.8 -283.6L2303.3 -260.0L2304.4 -219.0L2310.2 -188.5L2320.5 -166.0L2328.9 -156.1L2335.6 -150.7L2347.2 -144.8L2356.0 -142.1L2380.5 -140.1L2418.9 -144.9L2461.0 -155.0L2474.0 -144.0L2454.0 -1.0L2414.2 6.6L2378.5 10.3L2329.0 12.0L2301.1 10.7L2275.0 6.9L2250.8 0.5L2228.4 -8.4L2207.9 -19.9L2189.3 -33.9L2172.5 -50.5L2151.3 -79.7L2135.1 -113.7L2127.2 -139.1L2121.5 -166.6L2118.1 -196.2L2117.0 -228.0L2118.3 -261.7L2122.3 -293.2L2133.1 -336.2L2143.7 -362.1L2156.8 -385.8L2181.5 -417.0L2211.6 -442.6L2246.4 -462.1L2286.1 -475.5L2330.6 -482.6L2363.0 -484.0L2391.5 -482.9L2436.1 -476.2L2461.2 -469.2Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M2937.0 -335.8L2929.2 -154.9L2929.6 -139.7L2932.0 -132.7L2936.9 -128.2L2946.1 -127.1L2960.0 -130.0L2972.0 -120.0L2955.0 -20.0L2926.1 -4.2L2899.6 4.3L2862.0 10.0L2846.0 7.6L2823.9 -1.0L2807.3 -12.6L2790.6 -31.8L2781.6 -47.5L2776.0 -61.0L2769.0 -61.0L2756.2 -47.0L2736.0 -28.4L2722.0 -17.5L2700.0 -3.4L2669.0 11.0L2647.9 9.9L2628.1 7.1L2609.5 2.7L2592.1 -3.4L2576.0 -11.1L2561.1 -20.5L2547.5 -31.5L2535.4 -44.0L2525.2 -57.7L2516.9 -72.7L2507.8 -97.5L2504.1 -115.5L2502.0 -145.0L2502.6 -160.4L2507.3 -188.2L2516.7 -212.2L2530.8 -232.2L2549.5 -248.5L2573.0 -260.8L2586.5 -265.5L2617.0 -272.0L2759.0 -291.0L2757.7 -319.7L2754.7 -330.2L2751.3 -336.6L2745.2 -342.9L2739.0 -346.5L2719.1 -350.8L2703.8 -350.8L2686.5 -348.8L2647.8 -339.0L2603.6 -321.4L2567.0 -303.0L2555.0 -311.0L2534.0 -434.0L2568.1 -449.7L2604.6 -462.7L2643.4 -472.8L2682.8 -479.8L2721.8 -483.4L2757.9 -483.8L2794.1 -480.9L2826.5 -474.6L2855.0 -464.9L2871.9 -456.4L2893.9 -441.0L2911.5 -422.4L2920.7 -408.4L2930.6 -384.9L2936.0 -358.3ZM2700.0 -197.7L2691.4 -195.1L2684.6 -190.8L2679.8 -184.9L2676.6 -176.9L2675.0 -164.4L2675.8 -151.4L2679.7 -138.5L2684.2 -132.0L2690.3 -127.1L2697.8 -123.8L2706.9 -122.2L2718.8 -122.3L2739.1 -127.2L2759.0 -138.0L2759.0 -206.0Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M3370.0 -458.0L3345.0 -323.0L3323.0 -316.0L3293.7 -332.4L3269.0 -343.8L3239.7 -354.3L3211.7 -361.0L3195.4 -361.9L3183.7 -359.7L3176.3 -354.6L3173.1 -346.5L3173.7 -338.6L3176.8 -332.0L3182.3 -326.0L3190.2 -320.7L3211.3 -310.7L3281.2 -283.0L3319.7 -263.0L3330.7 -254.7L3344.4 -241.7L3362.6 -218.0L3369.3 -204.2L3375.3 -183.5L3377.9 -160.2L3377.0 -135.4L3372.5 -111.6L3364.4 -88.9L3352.7 -67.2L3341.3 -52.2L3327.5 -38.5L3311.3 -26.1L3279.0 -8.3L3264.3 -2.5L3240.3 4.3L3204.7 10.1L3153.3 11.9L3105.9 8.7L3045.8 -1.3L2997.0 -14.0L3020.0 -157.0L3036.0 -169.0L3063.3 -149.8L3092.2 -133.7L3122.6 -120.7L3151.1 -111.6L3175.9 -106.8L3199.7 -106.9L3211.9 -112.2L3215.7 -117.7L3216.9 -122.4L3216.3 -130.4L3213.2 -137.0L3207.7 -143.0L3199.8 -148.3L3178.7 -158.3L3108.6 -186.0L3069.6 -206.0L3058.4 -214.3L3044.6 -227.3L3026.4 -251.0L3017.9 -270.0L3012.7 -291.6L3011.0 -316.0L3012.1 -335.7L3017.2 -360.8L3023.8 -378.6L3036.0 -401.0L3047.7 -416.6L3071.9 -439.2L3101.8 -457.8L3137.2 -471.8L3177.2 -480.2L3222.0 -483.0L3274.4 -479.8L3316.7 -472.7Z"/><path transform="scale(0.20000)" fill="var(--logotext)" d="M3586.0 -194.0L3590.6 -179.8L3596.7 -167.4L3610.0 -150.4L3627.5 -138.1L3640.3 -132.8L3654.8 -129.0L3682.8 -126.1L3720.7 -128.0L3770.6 -136.3L3832.0 -151.0L3846.0 -141.0L3816.0 -9.0L3771.8 1.3L3729.3 8.1L3688.7 11.6L3651.6 11.7L3618.4 9.0L3587.4 3.6L3558.6 -4.5L3532.1 -15.3L3507.8 -28.7L3485.7 -44.9L3457.1 -73.9L3441.5 -95.8L3428.7 -119.8L3414.9 -159.5L3409.2 -188.6L3406.4 -219.7L3407.3 -267.9L3411.4 -297.7L3418.1 -325.6L3433.3 -363.6L3454.5 -397.1L3472.0 -417.0L3491.9 -434.5L3525.4 -455.7L3550.2 -466.5L3591.3 -477.6L3636.8 -482.7L3680.4 -481.9L3718.0 -476.4L3751.6 -466.0L3781.1 -450.9L3806.5 -431.0L3827.4 -406.8L3843.2 -378.9L3854.0 -347.2L3858.5 -324.0L3860.7 -299.1L3860.9 -277.3L3859.0 -250.1L3855.0 -221.0L3834.0 -196.0ZM3695.8 -313.3L3693.9 -326.3L3690.3 -337.1L3684.8 -345.8L3677.4 -352.2L3668.2 -356.6L3657.2 -358.7L3636.2 -357.6L3617.2 -349.9L3602.2 -335.8L3591.1 -315.2L3584.0 -288.0L3694.0 -292.0Z"/></g>`;
function logoColors() {
  const p = pal(), dark = lum(p.bg) < .2, tile = dark ? mix(p.ink, p.bg, .12) : '#1B2340';
  const nearWhite = c => rgb(c).reduce((t, v, i) => t + Math.abs(v - rgb('#EEF1F7')[i]), 0) < 60;
  const books = [2, 6, 5, 0, 1, 3, 4, 7].map(i => p.colors[i]).filter(c => contrast(c, tile) >= 2.6 && !nearWhite(c));
  return `--logotile:${tile};--logotext:${dark ? '#EEF1F7' : '#1B2340'};--logo1:${books[0]};--logo2:${books[1]};--logo3:${books[2]}`;
}
const logo = () => `<svg viewBox="0 0 1500 214" role="img" aria-label="Bible Bookcase" style="${logoColors()}">${LOGO}</svg>`;

// ---------- saved progress ----------
// Keeps the app’s first name on purpose: changing this would lose everyone’s saved reading.
const KEY = 'bible-track:v1';
const state = { read: {}, notes: {}, badges: [], finished: {}, last: {}, palette: 'glass', version: '111', haptics: true, other: {} };
function clean(raw) {
  const out = {};
  for (const id in MOST) {
    const list = raw && raw[id];
    if (!Array.isArray(list)) continue;
    const ok = [...new Set(list)].filter(c => Number.isInteger(c) && c >= 1 && c <= MOST[id]).sort((a, b) => a - b);
    if (ok.length) out[id] = ok;
  }
  return out;
}
// Notes are kept as { GEN: { 3: 'what I noticed' } }.
function cleanNotes(raw) {
  const out = {};
  for (const id in MOST) {
    const list = raw && raw[id]; if (!list || typeof list !== 'object') continue;
    for (let c = 1; c <= MOST[id]; c++) if (typeof list[c] === 'string' && list[c].trim()) (out[id] = out[id] || {})[c] = list[c];
  }
  return out;
}
// Badges are kept until someone deletes or archives them, whatever happens to the chapters.
//   badges:   [{ id, t, old }], where t is when it was earned and old means archived
//   finished: when each book was finished this time through; forgotten when the book is cleared
//   last:     when each badge was last given out, so one that was deleted doesn't come straight back
// 'bible73' remembers when the whole Catholic Bible was finished, so someone with a gold badge for 66 books can earn one for 73.
const ANY_BADGE = [...Object.keys(MOST), ...GROUPS.map(g => g.id).filter(id => id !== 'prophets')];
const DAY = 864e5;
const badgesFor = id => state.badges.filter(b => b.id === id && !b.old);
function cleanTimes(raw) {
  const out = {};
  for (const id of [...ANY_BADGE, 'bible73']) if (raw && Number.isFinite(raw[id]) && raw[id] > 0) out[id] = raw[id];
  return out;
}
function cleanBadges(raw) {
  const seen = new Set();
  return (Array.isArray(raw) ? raw : []).filter(b => b && ANY_BADGE.includes(b.id) && Number.isFinite(b.t) && b.t > 0 && !seen.has(b.id + b.t) && seen.add(b.id + b.t))
    .map(b => ({ id: b.id, t: b.t, ...(b.old ? { old: true } : {}) }));
}
// The first version of badges only kept one date for each.
const badgeData = s => s.badges || !s.earned ? { badges: cleanBadges(s.badges), finished: cleanTimes(s.finished), last: cleanTimes(s.last) }
  : { badges: cleanBadges(Object.entries(cleanTimes(s.earned)).map(([id, t]) => ({ id, t }))), finished: cleanTimes(s.earned), last: cleanTimes(s.earned) };
function award() {
  let now = Date.now(), any = false; // a step apart, so a section always comes after the book that finished it
  for (const id of BADGES) {
    const have = badgesFor(id);
    if (!isDone(id)) { if (!state.badges.some(b => b.id === id && b.t > (state.last[id] || 0) - DAY)) { delete state.last[id]; delete state.finished[id]; if (id === 'bible') delete state.last.bible73; } continue; }
    if (BOOKS[id] && !state.finished[id]) { state.finished[id] = now++; any = true; }
    // A section, or the whole Bible, is earned again only once every book in it has been read again.
    const key = id === 'bible' && catholic ? 'bible73' : id;
    const since = BOOKS[id] ? state.finished[id] : Math.min(...group(id).ids.map(b => state.finished[b]));
    if (since <= (state.last[key] || 0)) continue;
    any = true;
    if (have.some(b => now - b.t < DAY) && !(key === 'bible73' && !state.last[key])) { state.last[id] = state.last[key] = now++; continue; } // cleared by mistake and marked again
    if (id !== 'bible') have.forEach(b => { b.old = true; }); // the newest shows; the earlier one goes to the archive
    state.badges.push({ id, t: now }); state.last[id] = state.last[key] = now++;
  }
  return any;
}
const keepBadges = () => JSON.stringify([state.badges, state.finished, state.last]);
const putBack = kept => { [state.badges, state.finished, state.last] = JSON.parse(kept); };
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    if (VERSIONS.some(v => v[0] === s.version)) state.version = s.version;
    buildBookcase(kindOf(state.version)); state.other = s.other && typeof s.other === 'object' ? s.other : {};
    state.read = clean(s.read); state.notes = cleanNotes(s.notes); Object.assign(state, badgeData(s));
    if (PALETTES[s.palette]) state.palette = s.palette;
    state.haptics = s.haptics !== false;
  } catch (e) { /* first visit, or storage is off */ }
  if (award()) save();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch (e) { toast('This browser isn’t saving your reading. Turn off private browsing and try again.'); return false; }
}
// Only the chapters in this translation count. Any others (Daniel 13, say) wait, unseen, for the translation that has them.
const readHere = id => (state.read[id] || []).filter(c => c <= BOOKS[id].n);
const unseen = id => (state.read[id] || []).filter(c => c > BOOKS[id].n);
function setRead(id, list) { const l = [...list, ...unseen(id)]; if (l.length) state.read[id] = l; else delete state.read[id]; }
const got = id => readHere(id).length;
const done = id => got(id) === BOOKS[id].n;
const allDone = ids => ids.every(done);
const chaptersRead = () => ALL.reduce((s, b) => s + got(b), 0);
const booksRead = () => ALL.filter(done).length;
const noteOn = (id, c) => (state.notes[id] || {})[c] || '';
const noteCount = () => Object.values(state.notes).reduce((s, l) => s + Object.keys(l).length, 0);
function setNote(id, c, text) {
  const list = { ...state.notes[id] };
  if (text.trim()) list[c] = text; else delete list[c];
  if (Object.keys(list).length) state.notes[id] = list; else delete state.notes[id];
  return save();
}

// ---------- switching translation ----------
// Joel and Malachi are divided differently in the New American Bible, so their chapters are renumbered on the way in and out.
// Each new chapter lists the old ones it's made from, main one first.
const RENUMBER = { JOL: { in: { 1: [1], 2: [2], 3: [2], 4: [3] }, out: { 1: [1], 2: [2, 3], 3: [4] } }, MAL: { in: { 1: [1], 2: [2], 3: [3, 4] }, out: { 1: [1], 2: [2], 3: [3], 4: [3] } } };
const same = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null);
function renumber(read, notes, way) {
  for (const id in RENUMBER) {
    const map = RENUMBER[id][way], had = read[id] || [], r = [], n = {};
    for (const c in map) {
      if (map[c].every(x => had.includes(x))) r.push(+c);
    }
    for (const x in notes[id] || {}) { const c = Object.keys(map).find(c => map[c].includes(+x)); n[c] = n[c] ? n[c] + '\n\n' + notes[id][x] : notes[id][x]; }
    if (r.length) read[id] = r; else delete read[id];
    if (Object.keys(n).length) notes[id] = n; else delete notes[id];
  }
}
function setVersion(v) {
  const was = nab; state.version = v; buildBookcase(kindOf(v));
  if (was !== nab) {
    // Keep exactly what was there. If nothing changes in the meantime, switching back puts it all back as it was.
    const before = {}, pick = id => [state.read[id], state.notes[id]].map(x => x ? JSON.parse(JSON.stringify(x)) : null);
    for (const id in RENUMBER) before[id] = { had: pick(id) };
    const saved = state.other || {};
    renumber(state.read, state.notes, nab ? 'in' : 'out');
    for (const id in RENUMBER) {
      const s = saved[id];
      if (s && s.had && s.became && same(before[id].had, s.became)) {
        if (s.had[0]) state.read[id] = s.had[0]; else delete state.read[id];
        if (s.had[1]) state.notes[id] = s.had[1]; else delete state.notes[id];
      }
      before[id].became = pick(id);
    }
    state.other = before;
  }
  award(); save();
}
const plural = (n, w) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;

// ---------- screens ----------
const $ = s => document.querySelector(s);
const view = $('#view');
let celebrate = false, alsoFinished = '', celebrateTimer;

function paint() {
  const p = pal(), r = document.documentElement.style;
  r.setProperty('--first', p.bg); r.setProperty('--bg', p.bg); r.setProperty('--ink', p.ink);
  r.setProperty('--line', mix(p.ink, p.bg, .3)); r.setProperty('--quiet', mix(p.ink, p.bg, .78));
  $('meta[name=theme-color]').content = p.bg;
  const dark = lum(p.bg) < .2;
  r.colorScheme = dark ? 'dark' : 'light';
  // The loading screen in index.html shows before this file has loaded, so it needs the colors left out for it.
  try { localStorage.setItem('bible-track:splash', JSON.stringify([p.bg, logoColors()])); } catch (e) { /* storage is off */ }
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
const DROP = {}; ALL.forEach((id, i) => { DROP[id] = DROPS[i]; }); // ALL is still the standard 66 here
Object.assign(DROP, { TOB: 14, JDT: 2, '1MA': 21, '2MA': 7, WIS: 19, SIR: 5, BAR: 24 });
const spineHeight = id => 134 - DROP[id];
// Up to 13 books fit across a phone. A longer shelf gets two rows.
const rows = ids => ids.length > 13 ? [ids.slice(0, Math.ceil(ids.length / 2) + 1), ids.slice(Math.ceil(ids.length / 2) + 1)] : [ids];
const grow = id => 1 + Math.min(BOOKS[id].n, 80) / 45;

function shelfScreen() {
  const n = chaptersRead();
  view.innerHTML = `<div class="top"><h1 class="logo">${logo()}</h1><div class="icons">${badgesButton}${settingsButton}</div></div>
    <div class="progress"><p>${n ? `<b>${booksRead()} of ${ALL.length} books</b>, ${n.toLocaleString('en-US')} of ${TOTAL.toLocaleString('en-US')} chapters read` : 'Read every word, in any order, at any pace. Tap a book, then tap each chapter you’ve read.'}</p>${n ? shareButton('Share my progress') : ''}</div>
    <div class="shelves">${SHELVES.map((s, i) => `<section style="${vars(i)}" aria-label="${s.name}">
      ${rows(s.ids).map(ids => `<div class="books">${ids.map(id => {
        const b = BOOKS[id], d = done(id);
        return `<a class="spine${d ? ' done' : ''}" href="#/book/${id}" style="flex-grow:${(ids.length > 5 ? 1 + b.n / 600 : grow(id)).toFixed(2)}" aria-label="${b.name}, ${d ? 'finished' : `${got(id)} of ${b.n} chapters read`}">${d ? '' : `<i style="height:${got(id) / b.n * 100}%"></i>`}<span>${b.name}</span></a>`;
      }).join('')}</div>`).join('')}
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

// Places where YouVersion files a chapter somewhere unexpected.
const LETTERS = { nrsv: '1_1 3_1 4_1 5_1 8_1 10_1', nab: '1_1 3_1 4_1 4_2 8_1 10_1' }; // Esther's, A to F
const ELSEWHERE = { nrsv: { 'DAN.13': 'SUS.1_1', 'DAN.14': 'BEL.1_1', 'BAR.6': 'LJE.1_1' }, nab: { 'EST.1': 'ESG.1_2', 'EST.3': 'ESG.3', ...Object.fromEntries([2, 4, 5, 6, 7, 8, 9, 10].map(c => [`EST.${c}`, `ESG.${c}`])) } };
const isLetters = (id, c) => id === 'EST' && +c === 11;
// c is a chapter, or a letter from A to F in Esther.
function yvLink(id, c) {
  const kind = kindOf(state.version), letter = 'ABCDEF'.indexOf(c);
  const place = id === 'EST' && letter >= 0 && kind ? 'ESG.' + LETTERS[kind].split(' ')[letter] : (ELSEWHERE[kind] || {})[`${id}.${c}`] || `${id}.${c}`;
  return `https://www.bible.com/bible/${state.version}/${place}.${VERSIONS.find(v => v[0] === state.version)[1]}`;
}

function bookScreen(id) {
  const b = BOOKS[id];
  view.innerHTML = `<div class="page${slide ? (slide > 0 ? ' fromright' : ' fromleft') : ''}">
    <div style="${vars(b.shelf)}">
    <div class="top bar">${backArrow}<div class="head"><h1>${b.name}</h1><p id="count"></p></div>${shareButton(`Share ${b.name}`)}</div>
    <p class="hint">Touch and hold a chapter to add a note.</p>
    <div class="grid" role="group" aria-label="Chapters read">${Array.from({ length: b.n }, (_, i) => {
      const c = i + 1, add = isLetters(id, c), text = add ? 'A–F' : c, cls = 'ch';
      return state.haptics ? `<label class="${cls}" data-c="${c}"><input type="checkbox" switch><span>${text}</span></label>` : `<button class="${cls}" data-c="${c}">${text}</button>`;
    }).join('')}</div>
    <div class="yv"><label for="yvc">Read in the YouVersion Bible app</label>
      <select id="yvc">${Array.from({ length: b.n }, (_, i) => i + 1).filter(c => !isLetters(id, c)).map(c => `<option value="${c}">${id === 'PSA' ? 'Psalm' : 'Chapter'} ${c}</option>`).join('')}${isLetters(id, b.n) ? [...'ABCDEF'].map(l => `<option value="${l}">Chapter ${l}</option>`).join('') : ''}</select>
      <a class="btn main" id="yv" target="_blank" rel="noopener">Open in YouVersion</a></div>
    </div><button id="whole"></button></div>${arrows(id)}`;
  slide = 0;
  const sel = $('#yvc'), link = () => { $('#yv').href = yvLink(id, sel.value); };
  const refresh = () => {
    const read = new Set(readHere(id));
    view.querySelectorAll('.ch').forEach(x => { const on = read.has(+x.dataset.c); x.classList.toggle('read', on); const box = x.querySelector('input'); if (box) box.checked = on; else x.setAttribute('aria-pressed', on); });
    markNotes(id);
    $('#count').textContent = done(id) ? `You’ve read ${b.n === 1 ? 'the whole book' : `all ${count(id)}`}` : `${read.size} of ${b.n}${isLetters(id, b.n) ? '' : b.n === 1 ? ' chapter' : ' chapters'} read`;
    $('#whole').textContent = done(id) ? 'Clear this book' : 'Mark the whole book read';
    let next = 1; while (read.has(next) && next < b.n) next++;
    sel.value = read.has(next) ? 1 : isLetters(id, next) ? 'A' : next; link(); readyShare(id);
  };
  const change = (list, undoable) => {
    clearTimeout(celebrateTimer);
    const before = [...(state.read[id] || [])], kept = keepBadges(), was = [id, ...GROUPS.map(g => g.id)].filter(isDone);
    setRead(id, list); if (!list.length) delete state.finished[id];
    award(); save(); refresh();
    const fresh = [id, ...GROUPS.map(g => g.id)].filter(x => isDone(x) && !was.includes(x));
    if (fresh.length) {
      celebrate = true; alsoFinished = fresh.at(-1) === id ? '' : fresh.at(-1);
      celebrateTimer = setTimeout(() => { location.hash = '#/share/' + id; }, 750);
    }
    if (undoable) toast(badgesFor(id).length ? `${b.name} cleared. Its badge stays.` : `${b.name} cleared`, 'Undo', () => { if (before.length) state.read[id] = before; else delete state.read[id]; putBack(kept); save(); if (location.hash === '#/book/' + id) refresh(); else route(); });
  };
  const grid = view.querySelector('.grid');
  onHold(grid, '.ch', ch => openNote(id, +ch.dataset.c));
  // With haptics on, each chapter is a hidden on/off switch, because a real tap on one is the only way a web app can
  // give a little tick on an iPhone. With haptics off, each is an ordinary button. Android phones have a vibrate command instead.
  grid.onchange = e => mark(e.target);
  grid.onclick = e => { if (e.target.closest('button.ch')) mark(e.target); };
  const mark = el => {
    const c = +el.closest('.ch').dataset.c; tick();
    const s = new Set(readHere(id)); s.has(c) ? s.delete(c) : s.add(c);
    change([...s].sort((x, y) => x - y));
  };
  $('#whole').onclick = () => done(id) ? change([], true) : change(Array.from({ length: b.n }, (_, i) => i + 1));
  sel.onchange = link; refresh();
}

// ---------- notes: touch and hold a chapter ----------
const tick = () => { if (state.haptics && navigator.vibrate) navigator.vibrate(12); };
const count = id => isLetters(id, BOOKS[id].n) ? '10 chapters, plus A–F' : plural(BOOKS[id].n, 'chapter');
const chapterName = (id, c) => isLetters(id, c) ? 'Esther A–F' : BOOKS[id].n === 1 ? BOOKS[id].name : `${id === 'PSA' ? 'Psalm' : BOOKS[id].name} ${c}`;
function markNotes(id) {
  view.querySelectorAll('.ch').forEach(x => {
    const c = x.dataset.c, has = !!noteOn(id, c);
    x.classList.toggle('noted', has); (x.querySelector('input') || x).setAttribute('aria-label', `${isLetters(id, c) ? 'Chapters A to F' : `Chapter ${c}`}${has ? ', has a note' : ''}`);
  });
}
let held = false;
// Calls open() when something matching the selector is touched and held.
function onHold(box, selector, action) {
  let timer, from = null;
  const stop = () => { clearTimeout(timer); from = null; };
  const open = el => { stop(); held = true; touch = null; action(el); };
  box.addEventListener('pointerdown', e => {
    stop(); held = false;
    const el = e.target.closest(selector); if (!el || !e.isPrimary || e.button) return;
    from = { x: e.clientX, y: e.clientY }; timer = setTimeout(() => open(el), 480);
  });
  box.addEventListener('pointermove', e => { if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) stop(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => box.addEventListener(n, stop));
  box.addEventListener('dragstart', e => e.preventDefault());
  // Lifting the finger mustn't also tap whatever has opened underneath it, or count as a tap here.
  box.addEventListener('touchend', e => { if (held && e.cancelable) e.preventDefault(); }, { passive: false });
  box.addEventListener('click', e => { if (held) { held = false; e.preventDefault(); e.stopPropagation(); } }, true);
  // Right-click and the keyboard's menu key work too. On phones this keeps the system menu away.
  box.addEventListener('contextmenu', e => { const el = e.target.closest(selector); if (!el) return; e.preventDefault(); if (!note.open && !popup.open) open(el); });
}
const note = document.createElement('dialog');
note.id = 'note'; note.setAttribute('aria-labelledby', 'notefor');
note.innerHTML = '<div class="sheet"><h2 id="notefor" tabindex="-1"></h2><textarea aria-label="Note" placeholder="Write a note"></textarea><p class="trouble" role="alert"></p><div class="ends"><button class="quietlink" id="nonote">Delete note</button><button class="btn main" id="noted">Done</button></div></div>';
document.body.append(note);
const noteText = note.querySelector('textarea');
let noteAt = null, noteOpened = 0;
function openNote(id, c) {
  $('#toast').classList.remove('on');
  noteAt = [id, c]; noteOpened = Date.now();
  note.style.cssText = vars(BOOKS[id].shelf); fitNote();
  $('#notefor').textContent = chapterName(id, c); note.querySelector('.trouble').textContent = '';
  noteText.value = noteOn(id, c); $('#nonote').hidden = !noteText.value;
  document.documentElement.classList.add('noting');
  if (note.showModal) note.showModal(); else note.setAttribute('open', '');
  noteText.scrollTop = 0; $('#notefor').focus();
  // A new note is ready to type in; a saved one opens for reading, without the keyboard in the way.
  if (!noteText.value) {
    noteText.focus();
    addEventListener('touchend', () => { if (note.open && !noteText.value) noteText.focus(); }, { once: true }); // iPhones only bring up the keyboard from a touch
  }
}
function closeNote() { if (!note.open) return; if (note.close) note.close(); else { note.removeAttribute('open'); noteClosed(); } }
function noteClosed() { document.documentElement.classList.remove('noting'); held = false; noteAt = null; }
note.addEventListener('close', noteClosed);
// Saved with every letter, so nothing is lost if the app is closed partway through.
noteText.addEventListener('input', () => {
  if (!noteAt) return;
  const ok = setNote(...noteAt, noteText.value);
  note.querySelector('.trouble').textContent = ok ? '' : 'This note isn’t being saved. Copy it somewhere safe, then turn off private browsing.';
  $('#nonote').hidden = !noteText.value.trim(); markNotes(noteAt[0]);
});
$('#noted').onclick = closeNote;
$('#nonote').onclick = () => {
  const [id, c] = noteAt, was = noteText.value;
  setNote(id, c, ''); markNotes(id); closeNote();
  toast('Note deleted', 'Undo', () => { setNote(id, c, was); if (location.hash === '#/book/' + id) markNotes(id); });
};
note.addEventListener('click', e => { if (e.target === note && Date.now() - noteOpened > 700) closeNote(); });
// Keeps the whole note above the on-screen keyboard.
function fitNote() {
  const v = window.visualViewport; if (!v) return;
  note.style.setProperty('--room', v.height + 'px'); note.style.setProperty('--from', v.offsetTop + 'px');
}
if (window.visualViewport) ['resize', 'scroll'].forEach(n => visualViewport.addEventListener(n, () => { if (note.open) fitNote(); }));

// ---------- "are you sure?" ----------
const popup = document.createElement('dialog');
popup.id = 'popup'; popup.setAttribute('aria-labelledby', 'asking'); document.body.append(popup);
let askedAt = 0;
function ask(title, text, art, choices) {
  $('#toast').classList.remove('on');
  popup.innerHTML = `<div class="card">${art}<h2 id="asking" tabindex="-1"></h2><p></p><div class="choices">${choices.map((c, i) => `<button class="btn${i ? '' : ' main'}" data-i="${i}">${c[0]}</button>`).join('')}</div></div>`;
  $('#asking').textContent = title; popup.querySelector('p').textContent = text; askedAt = Date.now();
  popup.onclick = e => {
    const b = e.target.closest('button');
    if (b) { closePopup(); const act = choices[b.dataset.i][1]; if (act) act(); }
    else if (e.target === popup && Date.now() - askedAt > 700) closePopup();
  };
  if (popup.showModal) popup.showModal(); else popup.setAttribute('open', '');
  $('#asking').focus();
}
function closePopup() { held = false; if (popup.open) popup.close ? popup.close() : popup.removeAttribute('open'); }
popup.addEventListener('close', () => { held = false; });

const group = id => GROUPS.find(g => g.id === id);
const isDone = id => BOOKS[id] ? done(id) : !!group(id) && allDone(group(id).ids);
const label = id => BOOKS[id] ? BOOKS[id].name : group(id).name;
// Shared pictures speak as the reader: "I finished the book of Genesis", "I finished the Gospels".
const lead = id => BOOKS[id] ? 'I finished the book of' : 'I finished';

// Shown when a book or group is finished, and from a finished shelf.
async function finishScreen(id) {
  const party = celebrate, also = party ? alsoFinished : ''; celebrate = false;
  view.innerHTML = `<div class="top bar">${fromBadges ? backArrow.replace('#/', fromBadges).replaceAll('Back to bookcase', 'Back to badges') : backArrow}<h1>You finished ${label(id)}</h1>${shareButton('Share this picture')}</div>
    <img alt="" id="pic"${party ? ' class="new"' : ''}>${also ? `<div class="row"><a class="btn main" href="#/share/${also}">You also finished ${label(also)}</a></div>` : ''}${BOOKS[id] ? arrows(id) : ''}`;
  readyShare(id, true);
  const file = await picture; if (!$('#pic') || current !== id) return;
  const img = $('#pic'), url = URL.createObjectURL(file);
  img.onload = () => URL.revokeObjectURL(url);
  img.alt = `${lead(id)} ${label(id)}${BOOK_VERSES[id] ? '. ' + BOOK_VERSES[id][1] + ' ' + BOOK_VERSES[id][0] : ''}`; img.src = url;
}

// ---------- sharing: one button per page, and it shares that page ----------
const ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M7 11H5v10h14V11h-2"/></svg>';
const COG = '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M10.2 4.8L10.4 1.7L13.6 1.7L13.8 4.8L15.8 5.7L18.1 3.6L20.4 5.9L18.3 8.2L19.2 10.2L22.3 10.4L22.3 13.6L19.2 13.8L18.3 15.8L20.4 18.1L18.1 20.4L15.8 18.3L13.8 19.2L13.6 22.3L10.4 22.3L10.2 19.2L8.2 18.3L5.9 20.4L3.6 18.1L5.7 15.8L4.8 13.8L1.7 13.6L1.7 10.4L4.8 10.2L5.7 8.2L3.6 5.9L5.9 3.6L8.2 5.7Z"/><circle cx="12" cy="12" r="3.2"/></svg>';
const settingsButton = `<a class="icon" href="#/settings" aria-label="Settings" title="Settings">${COG}</a>`;
const badgesButton = '<a class="icon" id="tobadges" href="#/badges" aria-label="Badges" title="Badges"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M9.59 2.78A2.75 2.75 0 0 1 14.41 2.78A2.75 2.75 0 0 1 17.82 6.19A2.75 2.75 0 0 1 17.82 11.01A2.75 2.75 0 0 1 14.41 14.42A2.75 2.75 0 0 1 9.59 14.42A2.75 2.75 0 0 1 6.18 11.01A2.75 2.75 0 0 1 6.18 6.19A2.75 2.75 0 0 1 9.59 2.78ZM7.400 15.8L5.200 21.8L9 20.8L11 23L12 18.5L13 23L15 20.8L18.800 21.8L16.600 15.8"/></svg></a>';
// Every page except the bookcase starts with this. A phone's Home Screen app has no Back button of its own.
const backArrow = '<a class="icon back" href="#/" aria-label="Back to bookcase" title="Back to bookcase"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4.5M11 5l-7 7 7 7"/></svg></a>';
const shareButton = name => `<button class="icon share" aria-label="${name}" title="${name}">${ICON}</button>`;
let picture = null, current = '', pictureTimer, startPicture = null;
// The picture is made ahead of time, because phones only open the share menu right after a tap.
function readyShare(id, finished) {
  clearTimeout(pictureTimer); current = id;
  let begin; const wait = new Promise(r => { begin = r; });
  picture = wait.then(() => makePicture(id, finished)); picture.catch(() => {});
  startPicture = begin; pictureTimer = setTimeout(begin, BOOKS[id] ? 200 : 0);
}
async function makePicture(id, finished) {
  try { await Promise.all(['800 40px "Alegreya"', '800 40px "Alegreya Sans"', '500 40px "Alegreya Sans"'].map(f => document.fonts.load(f))); } catch (e) { /* falls back to system fonts */ }
  const canvas = !id ? drawShelves() : finished || isDone(id) ? drawFinished(id) : drawProgress(id);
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
const address = () => /^https?:$/.test(location.protocol) ? (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '') : 'biblebookcase.app';
// The last line of every shared picture.
// A QR code for https://biblebookcase.app, one hex number per row of 25 squares.
// If the address ever changes, this has to be made again.
const QR = '1fd6d7f 105f141 174d05d 174565d 174fb5d 1044e41 1fd557f 2b00 870483 cb555c 66d2d3 1b34418 5f5dfe 1a92618 10df40c 1718c57 15d85f5 13f1e 1fdf556 104791d 174cdf2 1748a55 1749ead 1056420 1fc477f'.split(' ').map(r => parseInt(r, 16).toString(2).padStart(25, '0'));
function drawInvite(x, bottom, edge = 80) {
  // Black on a white square in every theme, so any camera can read it.
  const cell = 6, quiet = 15, size = 25 * cell + quiet * 2, left = 1080 - edge - size, top = bottom - size, ink = x.fillStyle;
  x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect ? x.roundRect(left, top, size, size, 10) : x.rect(left, top, size, size); x.fill();
  x.fillStyle = '#10162B';
  QR.forEach((row, r) => [...row].forEach((on, c) => { if (on === '1') x.fillRect(left + quiet + c * cell, top + quiet + r * cell, cell, cell); }));
  x.fillStyle = ink; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.font = `500 36px ${SANS}`; x.fillText('Get your bookcase at', edge, top + size / 2 - 10);
  x.font = `800 48px ${SANS}`; x.fillText(address(), edge, top + size / 2 + 42);
}

function drawShelves() {
  const p = pal(), [c, x] = sheet(1080, 1920, p.bg), n = booksRead();
  x.fillStyle = p.ink; x.font = `800 88px ${SERIF}`;
  x.fillText(n === ALL.length ? `All ${n} books` : chaptersRead() ? `${n} of ${ALL.length} books` : 'I’m reading the Bible', 60, 138);
  x.font = `500 40px ${SANS}`;
  x.fillText(`${chaptersRead().toLocaleString('en-US')} of ${TOTAL.toLocaleString('en-US')} chapters of the Bible read`, 60, 196);
  SHELVES.forEach((s, i) => {
    const base = 376 + i * 186;
    spineRow(x, s.ids, 64, base, 952, 160, colored, 270);
    x.fillStyle = p.ink; x.fillRect(60, base, 960, 9);
  });
  drawInvite(x, 1892, 60);
  return c;
}
function wrap(x, text, width) {
  const lines = ['']; for (const w of text.split(' ')) { const t = (lines.at(-1) + ' ' + w).trim(); if (lines.at(-1) && x.measureText(t).width > width) lines.push(w); else lines[lines.length - 1] = t; } return lines;
}
const inFull = id => { const s = shades(BOOKS[id].shelf); return { bg: s.full, fg: s.on, done: true }; };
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
  x.font = `500 44px ${SANS}`; x.fillText(ids.length > 1 ? `${ids.length} books, ${plural(ch, 'chapter')}` : count(id), 80, y - size + 84);
  const top = y - size + 130, floor = 1112;
  if (big) {
    const shelves = SHELVES.filter(s => ids.includes(s.ids[0])), step = (floor - top) / shelves.length;
    shelves.forEach((s, i) => { const b = top + step * (i + 1); spineRow(x, s.ids.filter(i => ids.includes(i)), 84, b, 912, step - 24, inFull, 270); x.fillStyle = fg; x.fillRect(80, b, 920, 7); });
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
  x.fillStyle = fg; drawInvite(x, 1322);
  return c;
}

// A book that's still in progress: its chapters, colored in as far as they've been read.
function drawProgress(id) {
  const p = pal(), b = BOOKS[id], k = shades(b.shelf), n = got(id), read = new Set(readHere(id));
  const [c, x] = sheet(1080, 1350, p.bg);
  x.fillStyle = k.full; x.fillRect(0, 0, 1080, 28);
  x.fillStyle = p.ink; x.font = `500 58px ${SANS}`; x.fillText(n ? 'I’m reading the book of' : 'I’m starting the book of', 80, 150);
  let size = 154; do { size -= 4; x.font = `800 ${size}px ${SERIF}`; } while (x.measureText(b.name).width > 920);
  x.fillText(b.name, 76, 158 + size);
  x.font = `500 44px ${SANS}`; x.fillText(n ? `${n} of ${isLetters(id, b.n) ? b.n : plural(b.n, 'chapter')} read` : count(id), 80, 238 + size);
  const top = 296 + size, H = 1112 - top; let cell = 0, cols = 1;
  for (let k2 = 1; k2 <= 15; k2++) { const w = Math.min(920 / k2, H / Math.ceil(b.n / k2), 190); if (w > cell) { cell = w; cols = k2; } }
  const gap = Math.max(5, cell * .09); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < b.n; i++) {
    const w = cell - gap, l = 80 + i % cols * cell, t = top + Math.floor(i / cols) * cell, d = read.has(i + 1);
    x.fillStyle = d ? k.full : k.tint; x.beginPath(); x.roundRect ? x.roundRect(l, t, w, w, w * .1) : x.rect(l, t, w, w); x.fill();
    x.fillStyle = d ? k.on : p.ink; x.font = `${d ? 800 : 500} ${w * .42}px ${SANS}`; x.fillText(isLetters(id, i + 1) ? 'A–F' : i + 1, l + w / 2, t + w * .53, w * .86);
  }
  x.textBaseline = 'alphabetic'; x.fillStyle = p.ink; drawInvite(x, 1322);
  return c;
}

// ---------- badges ----------
// The ribbon is a tidied-up version of a hand drawing.
const ROSETTE = 'M40.8 10.7A9.4 9.4 0 0 1 59.2 10.7A9.4 9.4 0 0 1 75.1 19.9A9.4 9.4 0 0 1 84.3 35.8A9.4 9.4 0 0 1 84.3 54.2A9.4 9.4 0 0 1 75.1 70.1A9.4 9.4 0 0 1 59.2 79.3A9.4 9.4 0 0 1 40.8 79.3A9.4 9.4 0 0 1 24.9 70.1A9.4 9.4 0 0 1 15.7 54.2A9.4 9.4 0 0 1 15.7 35.8A9.4 9.4 0 0 1 24.9 19.9A9.4 9.4 0 0 1 40.8 10.7Z', TAILS = 'M25 66C24 82 18 96 10 109.5Q9 113 13 113.5L30 108.5L37.5 124.5Q39.5 126.5 41.5 124L50 102L58.5 131Q60.5 134 62.5 131L72 114.5L89 117.5Q92 117 90.5 113C82 98 77 84 75 66Z';
const METALS = { bronze: ['#F0B485', '#BE7440', '#8A4B22', '#6E3A18'], silver: ['#FAFBFD', '#BCC4CE', '#8792A0', '#66717E'], gold: ['#FFF0AE', '#F4BF35', '#C98A12', '#95600A'] };
const ribbon = m => `<svg viewBox="0 0 100 138" aria-hidden="true"><g stroke="${METALS[m][3]}" stroke-width="2.5" stroke-linejoin="round"><path d="${TAILS}" fill="url(#${m}-tail)"/><path d="${ROSETTE}" fill="url(#${m})"/></g></svg>`;
const metalPaint = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + Object.entries(METALS).map(([m, [hi, mid, low]]) => `<linearGradient id="${m}" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${mid}"/><stop offset=".32" stop-color="${hi}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient><linearGradient id="${m}-tail" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="${low}"/><stop offset="1" stop-color="${mid}"/></linearGradient>`).join('') + '</defs></svg>';
const BADGE_NAMES = { law: 'Law', history: 'History', poetry: 'Poetry and wisdom', major: 'Major prophets', minor: 'Minor prophets', gospels: 'Gospels', paul: 'Paul’s letters', general: 'General letters', ot: 'Old Testament', nt: 'New Testament', bible: 'The whole Bible' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthYear = t => { const d = new Date(t); return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
let fromBadges = '';

function badgesScreen(which) {
  // #/badges/sample shows every badge with made-up dates. It reads and saves nothing.
  const sample = which === 'sample', archive = which === 'archive';
  const mine = () => (sample ? BADGES.map((id, i) => ({ id, t: new Date(2026, 11 + (id === 'bible' ? 24 : i % 24), 1).getTime() + i }))
    : state.badges.filter(b => !!b.old === archive && BADGES.includes(b.id))).sort((a, b) => a.t - b.t); // first to last
  const called = b => BOOKS[b.id] ? BOOKS[b.id].name : BADGE_NAMES[b.id];
  const metal = b => b.id === 'bible' ? 'gold' : BOOKS[b.id] ? 'bronze' : 'silver';
  const art = b => `<span class="ribbon ${metal(b)}">${ribbon(metal(b))}${metal(b) === 'gold' ? '<i class="foil"></i><i class="glint"></i>' : ''}</span>`;
  const badge = b => {
    const inside = `${art(b)}<b>${called(b)}</b><time>${monthYear(b.t)}</time>`;
    return `<li data-id="${b.id}" data-t="${b.t}">${sample ? `<div>${inside}</div>` : `<a href="#/share/${b.id}" draggable="false">${inside}</a>`}</li>`;
  };
  view.innerHTML = `<div class="top bar">${archive ? backArrow.replace('#/', '#/badges').replaceAll('Back to bookcase', 'Back to badges') : backArrow}<h1>${archive ? 'Archived badges' : 'Badges'}</h1>${sample || archive ? '' : '<a class="barlink" href="#/badges/archive" aria-label="Archived badges">Archive</a>'}</div>${mine().length ? `${metalPaint}
    <div class="sort"><p class="hint">${sample ? '' : `Touch and hold a badge to ${archive ? 'move it back' : 'archive'} or delete it.`}</p><select id="order" aria-label="Sort badges"><option value="new">Last to first</option><option value="old">First to last</option></select></div>
    <div class="badges"></div>` : `<p>${archive ? 'Nothing here yet. On the Badges page, touch and hold a badge to archive it.' : 'Finish a book, a section or the whole Bible to earn a badge.'}</p>`}`;
  if (!mine().length) return;
  let newest = true;
  const show = () => {
    const list = mine(), years = new Map(); if (newest) list.reverse();
    for (const b of list) { const y = new Date(b.t).getFullYear(); years.set(y, [...(years.get(y) || []), b]); }
    $('.badges').innerHTML = [...years].map(([y, l]) => `<h2>${y}</h2><ul>${l.map(badge).join('')}</ul>`).join('');
    view.querySelectorAll('.ribbon.gold').forEach(shimmer);
  };
  $('#order').onchange = e => { newest = e.target.value === 'new'; show(); };
  $('.badges').onclick = e => { if (e.target.closest('.gold')) askToTilt(); };
  if (!sample) onHold($('.badges'), 'li', li => {
    const b = state.badges.find(x => x.id === li.dataset.id && x.t === +li.dataset.t); if (!b) return;
    const popUp = (title, choices) => {
      ask(title, title === called(b) ? monthYear(b.t) : `${called(b)}, ${monthYear(b.t)}`, art(b), choices);
      const g = popup.querySelector('.gold'); if (g) shimmer(g);
    };
    const change = (done, fn) => () => {
      const kept = keepBadges(), here = location.hash;
      fn(); award(); save();
      if (mine().length) show(); else route();
      toast(done, 'Undo', () => { putBack(kept); save(); if (location.hash === here) route(); });
    };
    const sure = () => popUp('Delete this badge?', [['Delete badge', change('Badge deleted', () => { state.badges = state.badges.filter(x => x !== b); })], ['Keep it']]);
    // Only the whole Bible can have more than one badge out at a time.
    const move = archive ? (b.id === 'bible' || !badgesFor(b.id).length) && ['Move back to Badges', change('Moved back to Badges', () => { delete b.old; })]
      : ['Archive badge', change('Badge archived', () => { b.old = true; })];
    if (move) popUp(called(b), [move, ['Delete badge', sure], ['Cancel']]); else sure();
  });
  show();
}

// The gold badge catches the light as the phone tips. Without a tilt sensor it drifts gently by itself.
let tilt = null, tiltAt = 0, asked = false, level = null;
addEventListener('deviceorientation', e => {
  if (e.gamma === null || e.beta === null) return;
  // Measured from however the phone is being held, which slowly becomes the new "level".
  if (!level) level = [e.gamma, e.beta];
  level = [level[0] + (e.gamma - level[0]) * .01, level[1] + (e.beta - level[1]) * .01];
  const near = v => Math.max(-1, Math.min(1, v / 22));
  tilt = [near(e.gamma - level[0]), near(e.beta - level[1])]; tiltAt = Date.now();
});
// iPhones ask permission first, and only right after a tap.
function askToTilt() {
  const D = window.DeviceOrientationEvent; if (asked || !D || !D.requestPermission) return;
  asked = true; D.requestPermission().catch(() => {});
}
view.addEventListener('click', e => { if (e.target.closest('#tobadges') && isDone('bible')) askToTilt(); });
function shimmer(el) {
  let x = 0, y = 0; const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const step = t => {
    if (!el.isConnected) return;
    const live = tilt && Date.now() - tiltAt < 1500, [tx, ty] = live ? tilt : [Math.sin(t / 1400) * .75, Math.cos(t / 1900) * .5];
    x += (tx - x) * .14; y += (ty - y) * .14;
    el.style.setProperty('--x', x.toFixed(3)); el.style.setProperty('--y', y.toFixed(3));
    requestAnimationFrame(step);
  };
  if (still) return; requestAnimationFrame(step);
}

// ---------- settings ----------
const tally = (chapters, notes) => [(chapters || !notes) && plural(chapters, 'chapter'), notes && plural(notes, 'note')].filter(Boolean).join(' and ');
function settingsScreen() {
  // The Home Screen steps only matter in a browser, and only the steps for this phone.
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent);
  const steps = [!android && '<b>iPhone:</b> in Safari, tap Share, then Add to Home Screen.', !apple && '<b>Android:</b> in Chrome, tap the menu, then Add to Home screen.'].filter(Boolean).map(t => `<p>${t}</p>`).join('');
  view.innerHTML = `<div class="top bar">${backArrow}<h1>Settings</h1></div>
    <button class="shareapp" id="tell">Share Bible Bookcase${ICON}</button>
    ${installed ? '' : `<h2>Get started</h2><h3>Add it to your Home Screen</h3>${steps}<p>Do this first. Chapters you mark here may not carry over.</p>`}
    <h2>Make it yours</h2>
    <h3>Theme Color</h3><div class="pals">${Object.entries(PALETTES).map(([k, [name, bg, ink, c]]) => `<button class="pal" data-p="${k}" aria-pressed="${k === state.palette}" style="background:${bg};color:${ink}"><div>${c.split(' ').map((h, i) => `<i style="background:${h};height:${72 + i * 5 % 4 * 9}%"></i>`).join('')}</div>${name}</button>`).join('')}</div>
    <div class="version"><label for="ver"><b>Bible translation</b><br>Used for YouVersion links</label><select id="ver">${VERSIONS.map(([v, short, name]) => `<option value="${v}"${v === state.version ? ' selected' : ''}>${short} – ${name}</option>`).join('')}</select></div>
    <button class="line" id="haptics" role="switch" aria-checked="${state.haptics}"><span><b>Haptic feedback</b><br>A small tick when you mark a chapter</span><i class="toggle"></i></button>
    <h2>Your reading</h2>
    <h3>Backup</h3><p>Your reading and notes are saved only on this device.</p>
    <div class="row"><button id="out">Save a backup</button><button id="in">Restore a backup</button><input type="file" id="file" accept=".json,application/json" hidden></div>
    <button class="quietlink" id="wipe">Clear all my reading</button>
    <p class="credit">Verses are from the Berean Standard Bible${catholic ? ' and the World English Bible' : ''}.</p>`;
  view.querySelector('.pals').onclick = e => {
    const b = e.target.closest('.pal'); if (!b) return;
    state.palette = b.dataset.p; save(); paint();
    view.querySelectorAll('.pal').forEach(x => x.setAttribute('aria-pressed', x === b));
  };
  $('#ver').onchange = e => { setVersion(e.target.value); };
  $('#haptics').onclick = () => { state.haptics = !state.haptics; $('#haptics').setAttribute('aria-checked', state.haptics); save(); tick(); };
  $('#out').onclick = async () => {
    const n = chaptersRead(), notes = noteCount();
    if (!n && !notes && !state.badges.length) return toast('There’s nothing to back up yet. No chapters are marked here.');
    const day = new Date(), stamp = [day.getFullYear(), day.getMonth() + 1, day.getDate()].map(v => String(v).padStart(2, '0')).join('-');
    const f = new File([JSON.stringify({ app: 'bible-track', read: state.read, notes: state.notes, badges: state.badges, finished: state.finished, last: state.last, palette: state.palette, version: state.version, other: state.other, haptics: state.haptics })], `bible-bookcase-backup-${stamp}.json`, { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click();
    toast(`Backup made with ${n || notes ? tally(n, notes) : plural(state.badges.length, 'badge')}`);
  };
  $('#in').onclick = () => $('#file').click();
  $('#file').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    e.target.value = '';
    try {
      const d = JSON.parse(await f.text()); if (d.app !== 'bible-track') throw 0;
      const add = clean(d.read), notes = cleanNotes(d.notes), old = chaptersRead(); let newNotes = 0;
      const theirs = badgeData(d);
      if (!Object.keys(add).length && !Object.keys(notes).length && !theirs.badges.length) return toast('That backup is empty. Look for an older backup file.');
      const looks = state.palette + state.version + state.haptics;
      // Use the backup's translation first, so its chapter numbers mean the same thing here.
      if (VERSIONS.some(v => v[0] === d.version) && d.version !== state.version) setVersion(d.version);
      for (const id in add) state.read[id] = [...new Set([...(state.read[id] || []), ...add[id]])].sort((a, b) => a - b);
      // A note never replaces a different one already here: both are kept.
      for (const id in notes) for (const c in notes[id]) {
        const here = noteOn(id, c), saved = notes[id][c]; if (here.includes(saved)) continue;
        (state.notes[id] = state.notes[id] || {})[c] = !here || saved.includes(here) ? saved : here + '\n\n' + saved; newNotes++;
      }
      const had = state.badges.length;
      for (const b of theirs.badges) {
        const same = state.badges.find(x => x.id === b.id && Math.abs(x.t - b.t) < DAY);
        if (same) same.t = Math.min(same.t, b.t); else state.badges.push(b);
      }
      // Only the whole Bible can have more than one badge out at a time.
      for (const id of ANY_BADGE) if (id !== 'bible') badgesFor(id).sort((a, b) => b.t - a.t).slice(1).forEach(b => { b.old = true; });
      for (const id in theirs.finished) if (isDone(id)) state.finished[id] = state.finished[id] || theirs.finished[id];
      for (const id in theirs.last) state.last[id] = Math.max(state.last[id] || 0, theirs.last[id]);
      const newBadges = state.badges.length - had; award();
      if (PALETTES[d.palette]) state.palette = d.palette;
      if (typeof d.haptics === 'boolean') state.haptics = d.haptics;
      const restyled = looks !== state.palette + state.version + state.haptics;
      save(); paint(); settingsScreen(); const more = chaptersRead() - old;
      toast(more || newNotes ? `Backup restored, ${tally(more, newNotes)} added` : newBadges ? `Backup restored, ${plural(newBadges, 'badge')} added` : restyled ? 'Settings restored' : 'Everything in that backup is already here');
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
    const clear = archive => {
      const old = JSON.parse(JSON.stringify(state.read)), kept = keepBadges();
      if (archive) state.badges.forEach(b => { if (b.id !== 'bible' && BADGES.includes(b.id)) b.old = true; });
      state.other = {}; ALL.forEach(id => setRead(id, [])); ALL.forEach(id => delete state.finished[id]); award(); save();
      toast(archive ? 'Reading cleared and badges archived' : 'All reading cleared', 'Undo', () => { state.read = old; putBack(kept); save(); route(); });
    };
    const count = state.badges.filter(b => !b.old && b.id !== 'bible' && BADGES.includes(b.id)).length, gold = badgesFor('bible').length;
    const text = `Every chapter will be unmarked.${noteCount() ? ' Your notes will stay.' : ''}`;
    if (!count) return ask('Clear all your reading?', text + (gold ? ' Your gold Bible badge always stays.' : ''), '', [['Clear my reading', () => clear(false)], ['Cancel']]);
    ask('Clear all your reading?', `${text} Do you want to archive your ${plural(count, 'badge')} too?${gold ? ' Your gold Bible badge always stays.' : ''}`, '',
      [['Clear and archive badges', () => clear(true)], ['Clear and keep badges', () => clear(false)], ['Cancel']]);
  };
}

let toastTimer;
function toast(msg, action, fn) {
  const t = $('#toast'); t.textContent = ''; const s = document.createElement('span'); s.textContent = msg; t.append(s);
  if (action) { const b = document.createElement('button'); b.textContent = action; b.onclick = () => { t.classList.remove('on'); fn(); }; t.append(b); }
  t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), action ? 10000 : 4500);
}

// ---------- moving around ----------
let shelfScroll = 0, last = '';
addEventListener('scroll', () => { if (last === 'shelf') shelfScroll = scrollY; }, { passive: true });
function route() {
  closeNote(); closePopup();
  clearTimeout(celebrateTimer);
  const [, page, id] = location.hash.split('/');
  last = '';
  if (page === 'book' && BOOKS[id]) bookScreen(id);
  else if (page === 'share' && (BOOKS[id] || group(id)) && (isDone(id) || state.badges.some(b => b.id === id))) finishScreen(id);
  else if (page === 'settings') settingsScreen();
  else if (page === 'badges') badgesScreen(id);
  else { shelfScreen(); last = 'shelf'; }
  document.body.className = last ? 'home' : BOOKS[id] ? 'inbook' : 'sub';
  if (last) fitNames();
  scrollTo(0, last ? shelfScroll : 0);
}
addEventListener('hashchange', e => { fromBadges = /#\/share\//.test(e.newURL) && (/#\/badges(\/archive)?$/.exec(e.oldURL) || [''])[0]; route(); view.focus({ preventScroll: true }); });
addEventListener('storage', e => { if (e.key === KEY) { load(); paint(); route(); } });
load(); paint(); route();
// The loading screen lifts once its animation has played and the lettering is ready, or after four seconds on a bad connection.
const splash = $('#splash');
if (splash) {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const lettering = document.fonts ? Promise.all(['800 40px "Alegreya"', '800 40px "Alegreya Sans"', '500 40px "Alegreya Sans"'].map(f => document.fonts.load(f))).catch(() => {}) : wait(0);
  const moving = splash.getAnimations ? splash.getAnimations({ subtree: true }) : [];
  const played = moving.length ? Promise.all(moving.map(a => a.finished)).catch(() => {}).then(() => wait(300)) : wait(600);
  Promise.race([Promise.all([lettering, played]), wait(4000)]).then(() => {
    if (last === 'shelf') fitNames();
    splash.classList.add('away'); setTimeout(() => splash.remove(), 300);
  });
}

// ---------- pull down to refresh ----------
// Compares the files on the web with the ones this page started from, and reloads only if they differ.
// Everything a person has done is already in localStorage, which a reload doesn't touch.
const PARTS = ['./', 'style.css', 'app.js'];
const REFRESHING = 'bible-track:refreshing'; // tells index.html to show the icon without the words
let running = null; // sw.js keeps a copy of whatever this page loaded
async function readRunning() {
  if (!window.caches) return;
  const texts = await Promise.all(PARTS.map(async f => { const c = await caches.match(new URL(f, location.origin + location.pathname)); return c ? c.text() : ''; }));
  if (texts.every(Boolean)) running = texts.join('\n');
}
setTimeout(() => { readRunning().catch(() => {}); }, 3000);
async function newerVersion() {
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), 10000);
  try {
    const texts = await Promise.all(PARTS.map(async f => {
      const a = await fetch(f, { cache: 'no-store', signal: stop.signal }); // sw.js lets these straight through
      if (!a.ok || a.redirected) throw 0;
      return a.text();
    }));
    return texts.join('\n') !== running;
  } finally { clearTimeout(late); }
}
const puller = document.createElement('div');
puller.id = 'pull'; puller.setAttribute('role', 'status');
puller.innerHTML = `<svg viewBox="0 0 214 214" aria-hidden="true">${LOGO.slice(0, LOGO.indexOf('<g transform="translate(254'))}</svg><span></span>`;
document.body.append(puller);
let pull = null, refreshing = false, pulledAt = 0;
const showPull = p => { puller.style.setProperty('--p', p.toFixed(3)); };
const dropPull = () => { pull = null; puller.classList.remove('live'); showPull(0); };
async function refresh() {
  refreshing = true; puller.classList.add('busy'); showPull(1); puller.lastChild.textContent = 'Checking for a new version';
  const pause = new Promise(r => setTimeout(r, 1300));
  let found = false, offline = false;
  try { found = await newerVersion(); } catch (e) { offline = true; }
  await pause;
  // Someone may have opened a note while this was checking. Leave them be; the next pull will find it.
  if (found && !note.open && !popup.open) {
    try { sessionStorage.setItem(REFRESHING, '1'); } catch (e) { /* the usual opening plays instead */ }
    if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(g => g && g.update()).catch(() => {});
    location.reload(); return;
  }
  puller.classList.remove('busy'); puller.lastChild.textContent = ''; dropPull(); refreshing = false;
  if (offline) toast('Couldn’t check for a new version. You can keep using this one.');
}
document.addEventListener('touchstart', e => {
  if (pull) dropPull();
  if (refreshing || e.touches.length !== 1 || scrollY > 0 || $('#splash') || note.open || popup.open || e.target.closest('select, input, textarea, .turn, #toast')) return;
  pull = { x: e.touches[0].clientX, y: e.touches[0].clientY, on: false, p: 0 };
}, { passive: true });
// Only a downward drag that starts at the very top is taken over. Every other touch scrolls as usual.
document.addEventListener('touchmove', e => {
  if (!pull) return;
  const dx = e.touches[0].clientX - pull.x, dy = e.touches[0].clientY - pull.y;
  if (!pull.on) {
    if (!dx && !dy) return;
    if (e.touches.length !== 1 || dy <= Math.abs(dx) || scrollY > 0 || !e.cancelable || note.open || popup.open) { pull = null; return; }
    pull.on = true;
  }
  if (note.open || popup.open || e.touches.length !== 1) return dropPull();
  if (e.cancelable) e.preventDefault();
  if (dy > 10) { touch = null; pulledAt = Date.now(); puller.style.cssText = logoColors(); puller.classList.add('live'); }
  if (dy < 0) scrollTo(0, -dy); // changed their mind and scrolled down instead
  pull.p = Math.max(0, Math.min(1, (dy - 10) / 110)); showPull(pull.p);
}, { passive: false });
document.addEventListener('touchend', () => { if (!pull) return; const go = pull.on && pull.p >= 1; dropPull(); if (go) refresh(); });
document.addEventListener('touchcancel', () => { if (pull) dropPull(); });
// Letting go of a pull isn't a tap on whatever was under the finger.
document.addEventListener('click', e => { if (Date.now() - pulledAt < 350) { e.preventDefault(); e.stopPropagation(); } }, true);

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
