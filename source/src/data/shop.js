// Amazon UK affiliate tag and the gift guide. Links go to Amazon search results, so they never point at a product that has gone.
// Never on Kids Zone pages. Never betting.
import { GUIDES } from './guides.js';
export const AMZ_TAG = 'gmh710f-21';
export const amz = q => `https://www.amazon.co.uk/s?k=${encodeURIComponent(q).replace(/%20/g, '+')}&tag=${AMZ_TAG}`;
export const GIFTS = [
  { id: 'darts', title: 'For the darts fan', items: [
    ['Winmau Blade 6 dartboard', 'Winmau Blade 6 dartboard', 'A bristle board from one of the biggest names in darts. Built for years of practice at home.'],
    ['Dartboard cabinet', 'dartboard cabinet', 'Protects the wall and makes the board look smart when the doors are shut.'],
    ['Tungsten darts', 'tungsten darts set', 'Slimmer and heavier than brass darts, so they group more tightly. A real step up from pub arrows.'],
    ['Oche mat', 'darts oche mat', 'Marks the throwing line at the right distance and saves the carpet.'],
  ]},
  { id: 'football', title: 'For the football fan', items: [
    ['Subbuteo', 'Subbuteo', 'The flick-to-kick table football game that has been played since the 1940s.'],
    ['Pop-up goals', 'pop up football goals garden', 'Two goals that fold flat. Ideal for the garden or the park.'],
    ['Size 5 football', 'size 5 football', 'Full-size match ball for adults and over-12s.'],
    ['Table football', 'table football', 'A proper bar-style table for the games room.'],
  ]},
  { id: 'cricket', title: 'For the cricket fan', items: [
    ['Wisden Cricketers\' Almanack', 'Wisden Cricketers Almanack 2026', 'The yellow "Bible of cricket", published every year since 1864.'],
    ['Kwik Cricket set', 'Kwik Cricket set', 'Plastic bat, ball and stumps for the garden or the beach.'],
    ['Garden cricket set', 'garden cricket set wooden', 'A wooden bat and stumps for summer back-garden Tests.'],
  ]},
  { id: 'rugby-tennis-golf', title: 'Rugby, tennis and golf', items: [
    ['Gilbert rugby ball', 'Gilbert rugby ball', 'A name rugby players know well. Pick the size for the player.'],
    ['Swingball', 'Swingball', 'The garden tennis game on a pole. Good for all ages.'],
    ['Tennis balls', 'tennis balls tube', 'A fresh tube makes all the difference to a knock-about.'],
    ['Putting mat', 'golf putting mat', 'Practise your putting indoors through the winter.'],
  ]},
  { id: 'books', title: 'Sports books worth reading', items: [
    ['Inverting the Pyramid, by Jonathan Wilson', 'Inverting the Pyramid Jonathan Wilson', 'The history of football tactics, told brilliantly.'],
    ['Open, by Andre Agassi', 'Open Andre Agassi', 'An honest sports memoir, even for people who don\'t follow tennis.'],
    ['The Numbers Game, by Chris Anderson and David Sally', 'The Numbers Game Chris Anderson David Sally', 'What football data really tells us.'],
    ['Moneyball, by Michael Lewis', 'Moneyball Michael Lewis', 'How a baseball team used numbers to beat richer rivals.'],
    ['Fever Pitch, by Nick Hornby', 'Fever Pitch Nick Hornby', 'What it feels like to follow a team for life.'],
    ['Brilliant Orange, by David Winner', 'Brilliant Orange David Winner', 'Dutch football, and the way the Dutch think about space.'],
    ['The Mixer, by Michael Cox', 'The Mixer Michael Cox', 'How Premier League tactics changed from 1992.'],
    ['Bounce, by Matthew Syed', 'Bounce Matthew Syed', 'Talent, practice and what really makes a champion.'],
  ]},
  { id: 'family', title: 'For the whole family', items: [
    ['Mini snooker table', 'mini snooker table', 'A table-top snooker set for the kitchen table.'],
    ['Sports day set', 'sports day race set egg and spoon sack race', 'Sacks, eggs and spoons for our Sports Day at Home games.'],
    ['Cones and bibs', 'training cones and bibs', 'Mark out pitches and pick teams in the park.'],
    ['Panini sticker album', 'Panini sticker album', 'The swapping, the doubles and the one you can never find.'],
  ]},
];

// Gift picks matched to each page. Every item: [name, Amazon search, why]. Searches, not product IDs, so links never die.
export const PICKS = {
  quiz: [
    ['Sports quiz books', 'sports quiz book', 'Thousands of questions for car journeys, Christmas Day and quiz nights.'],
    ['Pub quiz buzzers', 'quiz buzzer set', 'Proper game-show buzzers so you know who hit first.'],
    ['Guinness World Records', 'Guinness World Records book', 'The yearly book of records, with a big sport section.'],
  ],
  pubquiz: [
    ['Quiz buzzers', 'quiz buzzer set', 'Run your quiz night like a TV show.'],
    ['Mini whiteboards and pens', 'mini whiteboards for quiz', 'Teams write answers and hold them up. No paper to collect.'],
    ['Sports quiz books', 'sports quiz book', 'More rounds when ours run out.'],
  ],
  football: [
    ['Subbuteo', 'Subbuteo', 'The flick-to-kick table football game played since the 1940s.'],
    ['Football tactics board', 'football tactics board magnetic', 'Magnetic board to pick your team and plan the shape.'],
    ['Football annuals and books', 'football book', 'Histories, biographies and stats for the fan who knows it all.'],
  ],
  grounds: [
    ['Football ground guides', 'football grounds guide book', 'Books for groundhoppers on every stadium in the country.'],
    ['Stadium jigsaw puzzles', 'football stadium jigsaw', 'Iconic grounds as 1000-piece puzzles.'],
    ['Football stadium prints', 'football stadium print', 'Line drawings and prints of famous grounds for the wall.'],
  ],
  players: [
    ['Football autobiographies', 'football autobiography', 'The life stories of the players behind the clues.'],
    ['Panini sticker album', 'Panini sticker album', 'The swapping, the doubles and the one you can never find.'],
    ['Football trivia books', 'football trivia book', 'For the fan who got every clue today.'],
  ],
  referee: [
    ['Referee kit', 'referee whistle cards set', 'Whistle, cards and notebook. Settle the argument yourself.'],
    ['The Laws of the Game explained', 'football laws of the game book', 'Books that explain the rules properly, offside included.'],
    ['Pop-up goals', 'pop up football goals garden', 'Two goals that fold flat. Ideal for the garden or the park.'],
  ],
  cricket: [
    ["Wisden Cricketers' Almanack", 'Wisden Cricketers Almanack', 'The yellow "Bible of cricket", published every year since 1864.'],
    ['Kwik Cricket set', 'Kwik Cricket set', 'Plastic bat, ball and stumps for the garden or the beach.'],
    ['Cricket books', 'cricket book', 'Histories and memoirs from the greatest game ever invented.'],
  ],
  darts: [
    ['Winmau Blade 6 dartboard', 'Winmau Blade 6 dartboard', 'A bristle board from one of the biggest names in darts.'],
    ['Tungsten darts', 'tungsten darts set', 'Slimmer and heavier than brass, so they group tighter.'],
    ['Dartboard cabinet', 'dartboard cabinet', 'Protects the wall and looks smart when shut.'],
  ],
  allsports: [
    ['Swingball', 'Swingball', 'The garden tennis game on a pole. Good for all ages.'],
    ['Table football', 'table football', 'A proper bar-style table for the games room.'],
    ['Mini snooker table', 'mini snooker table', 'A table-top snooker set for the kitchen table.'],
  ],
  family: [
    ['Sports day set', 'sports day race set egg and spoon sack race', 'Sacks, eggs and spoons for our Sports Day at Home.'],
    ['Cones and bibs', 'training cones and bibs', 'Mark out pitches and pick teams in the park.'],
    ['Swingball', 'Swingball', 'The garden tennis game on a pole. Good for all ages.'],
  ],
  books: [
    ['Inverting the Pyramid, by Jonathan Wilson', 'Inverting the Pyramid Jonathan Wilson', 'The history of football tactics, told brilliantly.'],
    ['Open, by Andre Agassi', 'Open Andre Agassi', "An honest sports memoir, even if you don't follow tennis."],
    ['Bounce, by Matthew Syed', 'Bounce Matthew Syed', 'Talent, practice and what really makes a champion.'],
  ],
  stats: [
    ['The Numbers Game', 'The Numbers Game Chris Anderson David Sally', 'What football data really tells us.'],
    ['Moneyball, by Michael Lewis', 'Moneyball Michael Lewis', 'How a baseball team used numbers to beat richer rivals.'],
    ['Football stats books', 'football statistics book', 'Records and numbers for settling arguments.'],
  ],
  advent: [
    ['Football advent calendars', 'football advent calendar', 'A door a day until Christmas for the football fan.'],
    ['Sports quiz books', 'sports quiz book', 'Questions for the Christmas table.'],
    ['Subbuteo', 'Subbuteo', 'The Boxing Day tournament, sorted.'],
  ],
};
// Page slug to picks. Pages not listed get no box (settings, about, newsletter and so on).
export const PAGE_PICKS = {
  '': 'quiz', index: 'quiz', daily: 'quiz', challenge: 'quiz', 'weekly-expert': 'quiz', 'speed-round': 'quiz', 'true-or-false': 'quiz', countdown: 'quiz', connections: 'quiz', 'which-sport': 'allsports', 'guess-the-sport': 'allsports', bingo: 'quiz', passport: 'allsports', play: 'quiz',
  'pub-quiz': 'pubquiz',
  'sports-grid': 'football', 'the-grid': 'football', 'pick-your-xi': 'football', 'call-it-football': 'football', 'legends-xi': 'football',
  'ground-guesser': 'grounds', 'who-am-i': 'players', 'guess-the-player': 'players', 'name-them-all': 'players',
  'is-it-a-foul': 'referee', 'call-it': 'cricket', 'call-it-india': 'cricket',
  'higher-or-lower': 'stats', 'stat-attack': 'stats', 'stats-detective': 'stats',
  'sports-day': 'family', advent: 'advent',
  read: 'books', flashback: 'books', stories: 'books', 'on-this-day': 'books', 'this-week': 'quiz', 'round-up': 'books', rewind: 'books', archive: 'books', sports: 'allsports', watch: 'books', replays: 'books', laughs: 'books',
};
// Kit and books for each sport guide (sports/<id>.html). Searches, not product IDs.
export const SPORT_PICKS = {
  football: PICKS.football, cricket: PICKS.cricket, darts: PICKS.darts,
  'rugby-union': [['Gilbert rugby ball', 'Gilbert rugby ball', 'The ball most rugby players grew up with. Pick the size for the player.'], ['Tag rugby set', 'tag rugby belts set', 'No-contact rugby for the garden, the park or a school team.'], ['Rugby books', 'rugby union book', 'Memoirs and histories from the World Cup era.']],
  'rugby-league': [['Rugby league ball', 'rugby league ball', 'The slimmer league ball, built for passing and kicking.'], ['Tag rugby set', 'tag rugby belts set', 'No-contact rugby for the garden or the park.'], ['Rugby league books', 'rugby league book', 'The great players, clubs and Challenge Cup finals.']],
  tennis: [['Adult tennis racket', 'adult tennis racket', 'A good all-round racket to get you on court.'], ['Tennis balls', 'tennis balls tube', 'A fresh tube makes all the difference.'], ['Open, by Andre Agassi', 'Open Andre Agassi', "An honest sports memoir, even if you don't follow tennis."]],
  golf: [['Putting mat', 'golf putting mat', 'Work on your putting indoors through the winter.'], ['Golf balls', 'golf balls pack', 'A fresh box for the next round.'], ['Five Lessons, by Ben Hogan', 'Five Lessons Ben Hogan', 'The classic book on building a golf swing.']],
  'formula-1': [['LEGO Speed Champions F1 sets', 'LEGO Speed Champions Formula 1', 'Build the current cars brick by brick.'], ['F1 model cars', 'formula 1 model car', 'Die-cast models of famous cars for the shelf.'], ['Formula 1 books', 'formula 1 book', 'Biographies and the inside story of the teams.']],
  athletics: [['Running books', 'running book', 'Training, memoirs and the great races.'], ['Digital stopwatch', 'digital sports stopwatch', 'Time your own runs and races in the park.'], ['Agility ladder', 'agility speed ladder', 'Footwork drills for any sport.']],
  netball: [['Size 5 netball', 'size 5 netball', 'The match size for adults and over-11s.'], ['Netball post and ring', 'netball post and ring', 'Freestanding post for shooting practice at home.'], ['Netball bibs', 'netball bibs set', 'A full set of position bibs, GS to GK.']],
  snooker: [['Mini snooker table', 'mini snooker table', 'A table-top set for the kitchen table.'], ['Snooker cue', 'snooker cue', 'Your own cue, so you stop blaming the club one.'], ['Snooker books', 'snooker book', 'Autobiographies of the greats, from Davis to O\'Sullivan.']],
  boxing: [['Boxing gloves', 'boxing gloves', 'Training gloves for pads and bag work.'], ['Skipping rope', 'boxing skipping rope', 'The boxer\'s warm-up, and the best cheap fitness kit there is.'], ['Boxing books', 'boxing book', 'Biographies and the great fights, told properly.']],
  cycling: [['Bike lights set', 'bike lights set USB rechargeable', 'Be seen on winter evenings. Rechargeable, front and back.'], ['Bike multi-tool', 'bike multi tool', 'Fix most roadside problems with one tool.'], ['Cycling books', 'cycling book', 'The Tour, the climbs and the riders who won them.']],
  'horse-racing': [['Binoculars', 'binoculars for horse racing', 'Follow your horse round the far side of the course.'], ['Horse racing books', 'horse racing book', 'The great horses, jockeys and trainers.'], ['Racing hip flask', 'hip flask gift', 'A traditional gift for a cold day at the races.']],
  basketball: [['Size 7 basketball', 'size 7 basketball', 'The full-size ball for adults.'], ['Basketball hoop', 'basketball hoop outdoor', 'A hoop for the drive or the garden.'], ['Basketball books', 'basketball book', 'The players and teams that changed the game.']],
  hockey: [['Hockey stick', 'field hockey stick', 'Pick the length for the player\'s height.'], ['Hockey balls', 'field hockey balls', 'Smooth balls for practice on grass or turf.'], ['Hockey shin pads', 'hockey shin pads', 'Every player needs them, from juniors up.']],
  swimming: [['Swimming goggles', 'swimming goggles', 'Anti-fog goggles for lane swimming.'], ['Kickboard', 'swimming kickboard', 'Build leg strength and technique.'], ['Swim watch', 'swim watch waterproof lap counter', 'Counts lengths so you don\'t have to.']],
  squash: [['Squash racket', 'squash racket', 'A good starter racket for club play.'], ['Double yellow dot balls', 'squash balls double yellow dot', 'The ball the pros use. Slow, so warm it up.'], ['Squash eyewear', 'squash protective eyewear', 'Protective glasses, compulsory for juniors.']],
  hurling: [['Hurley', 'hurley', 'Choose the size for the player. Ash is traditional.'], ['Sliotar', 'sliotar', 'The leather hurling ball.'], ['Hurling helmet', 'hurling helmet', 'Compulsory at every level of the game.']],
  'gaelic-football': [["O'Neills Gaelic football", "O'Neills gaelic football", 'The ball used in Gaelic football at every level.'], ['GAA books', 'GAA book', 'The counties, the finals and the players.'], ['Training cones and bibs', 'training cones and bibs', 'Mark out a pitch and pick teams.']],
  curling: [['Table curling game', 'table curling game', 'Slide the stones down the kitchen table and knock your rival\'s out.'], ['Curling books', 'curling book', 'The game, its history and its tactics.'], ['Winter sports books', 'winter olympics book', 'The Winter Olympics and the sports in it.']],
  kabaddi: [['Kabaddi books', 'kabaddi book', 'The rules, the leagues and the great raiders.'], ['Exercise mat', 'exercise mat thick', 'A soft surface for tag-and-tackle games at home.']],
  'sepak-takraw': [['Sepak takraw ball', 'sepak takraw ball', 'A synthetic rattan ball, so you can try the kicks yourself.'], ['Footbag (hacky sack)', 'hacky sack footbag', 'Keepy-ups with your feet: the same skill, a smaller ball.']],
  'american-football': [['American football', 'american football ball', 'Learn to throw a proper spiral.'], ['Flag football set', 'flag football set', 'The no-tackle game for the garden and the park.'], ['NFL books', 'NFL book', 'The teams, the Super Bowls and the players.']],
};
// True stories (stories/<id>.html): the book or kit that goes with each one.
export const STORY_PICKS = {
  wilkinson: [['Jonny Wilkinson\'s autobiography', 'Jonny Wilkinson autobiography', 'His own account of the kick, and what it cost him.'], ['Rugby World Cup books', 'Rugby World Cup 2003 book', 'The 2003 campaign from the people who were there.'], ['Gilbert rugby ball', 'Gilbert rugby ball', 'Practise the drop goal in the garden.']],
  leicester: [['Books on Leicester\'s title', 'Leicester City 5000-1 book', 'The full story of the 2015-16 season.'], ['Jamie Vardy\'s autobiography', 'Jamie Vardy From Nowhere', 'From Nowhere: his own story of the rise.'], ['Football books', 'football book', 'More histories and biographies.']],
  vardy: [['Jamie Vardy\'s autobiography', 'Jamie Vardy From Nowhere', 'From Nowhere: his own story, factory floor and all.'], ['Books on Leicester\'s title', 'Leicester City 5000-1 book', 'The full story of the 2015-16 season.'], ['Football books', 'football book', 'More histories and biographies.']],
  bannister: [['The First Four Minutes, by Roger Bannister', 'The First Four Minutes Roger Bannister', 'Bannister\'s own account of the run.'], ['Running books', 'running book', 'The great races and the people who ran them.'], ['Digital stopwatch', 'digital sports stopwatch', 'Time your own mile.']],
  switzer: [['Marathon Woman, by Kathrine Switzer', 'Marathon Woman Kathrine Switzer', 'Her own story of Boston 1967 and what came after.'], ['Running books', 'running book', 'Training, memoirs and the great races.'], ['Running belt', 'running belt phone', 'Carry your phone and keys on a long run.']],
  bolt: [['Usain Bolt\'s autobiography', 'Usain Bolt autobiography', 'The fastest man ever, in his own words.'], ['Running books', 'running book', 'The great races and the people who ran them.'], ['Digital stopwatch', 'digital sports stopwatch', 'See how far off 9.58 you are.']],
  istanbul: [['Books on Istanbul 2005', 'Liverpool Istanbul 2005 book', 'The night told by the players and fans who were there.'], ['Liverpool FC books', 'Liverpool FC history book', 'The club\'s European nights.'], ['Football books', 'football book', 'More histories and biographies.']],
  lionesses: [['Lionesses books', 'Lionesses Euro 2022 book', 'The story of the summer women\'s football changed.'], ['Women\'s football books', 'women\'s football book', 'The history and the players.'], ['Size 5 football', 'size 5 football', 'Get out in the park.']],
  gilmore: [['Surfing books', 'surfing book', 'The waves, the champions and the culture.'], ['Bodyboard', 'bodyboard', 'The easy way into the waves for all the family.']],
};
export const IE_PICKS = [['Hurley', 'hurley', 'Choose the size for the player. Ash is traditional.'], ['Sliotar', 'sliotar', 'The leather hurling ball.'], ["O'Neills Gaelic football", "O'Neills gaelic football", 'The ball used at every level of the game.']];

const GUIDE_NAMES = Object.fromEntries(GUIDES.map(g => [g.id, ['formula-1', 'american-football', 'gaelic-football'].includes(g.id) ? g.name : g.name.charAt(0).toLowerCase() + g.name.slice(1)]));
// Returns { h, xh, items, key } for the page, or null. h is the heading; xh the November–December (Christmas) version.
export const picksFor = path => {
  const slug = path.replace(/^\//, '').replace(/\.html$/, '').replace(/\/index$/, '');
  const GG = GUIDE_NAMES;
  let m;
  if ((m = slug.match(/^sports\/(.+)$/)) && SPORT_PICKS[m[1]]) { const n = GG[m[1]] || 'this sport'; return { h: `Get into ${n}: kit and books`, xh: `Christmas gifts for the ${n} fan`, items: SPORT_PICKS[m[1]], key: 'sport-' + m[1] }; }
  if ((m = slug.match(/^stories\/(.+)$/)) && STORY_PICKS[m[1]]) return { h: 'Read the full story', xh: 'Christmas gift ideas from this story', items: STORY_PICKS[m[1]], key: 'story-' + m[1] };
  if (/^ireland(\/|$)/.test(slug)) return { h: 'Kit for the hurler and the footballer', xh: 'Christmas gifts for the GAA fan', items: IE_PICKS, key: 'ireland' };
  let items = null;
  if (/darts/.test(slug)) items = PICKS.darts;
  else if (/^(flashback|sports)\//.test(slug)) items = /cricket/.test(slug) ? PICKS.cricket : /football/.test(slug) ? PICKS.football : PICKS.books;
  else { const k = PAGE_PICKS[slug]; items = k ? PICKS[k] : null; }
  return items ? { h: 'Picked for sports fans', xh: 'Christmas gifts for sports fans', items, key: 'page-' + (slug || 'home').replace(/\//g, '-') } : null;
};
