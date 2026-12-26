// Everything Midnight Mile sells. The server reads this once, when it builds a new database.
// After that the admin pages are the place to change products, prices and stock.

const women = ['36', '37', '38', '39', '40', '41'];
const men = ['40', '41', '42', '43', '44', '45', '46'];
const both = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'];
export const sizeOrder = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'];

export const categories = [
  { slug: 'run', name: 'Run', blurb: 'Road shoes for the long way home.', sort: 1 },
  { slug: 'court', name: 'Court', blurb: 'High collars, loud decades.', sort: 2 },
  { slug: 'street', name: 'Street', blurb: 'The ones that never left.', sort: 3 },
  { slug: 'trail', name: 'Trail', blurb: 'Grip for ground you cannot see.', sort: 4 },
  { slug: 'boots', name: 'Boots', blurb: 'For rain, cold and standing about.', sort: 5 },
  { slug: 'heels', name: 'Heels and flats', blurb: 'For the end of the street with the music.', sort: 6 },
];

/** One colour of a shoe: its files share a name, and stock is listed from the smallest size to the largest. */
const colour = (file, name, hex, stock) => ({ file, name, hex, stock });

// The lists are written in rough numbers. This spreads them, so only a few sizes run low.
const shelf = (n, i) => n > 1 ? n * 2 + i % 2 : n && i % 2 ? 4 : n;

/** `scan` is the length, width and height in centimetres of the pair in the pictures. */
function shoe({ sizes, scan, colours, facts, ...rest }) {
  const angles = [['', 'main', 'from the side'], ['-turn', 'alt', 'turned towards you'], ['-heel', 'detail', 'from behind'], ['-top', 'detail', 'from above']];
  return {
    was: null, featured: false,
    ...rest,
    specs: [
      ...Object.entries(facts).map(([label, value]) => ({ label, value })),
      { label: 'Pair in the pictures', value: `${scan[0]} cm long, ${scan[1]} cm wide, ${scan[2]} cm tall` },
    ],
    model: { scan },
    images: colours.flatMap(c => angles.map(([end, role, seen]) => (
      { file: `/pairs/${c.file}${end}.webp`, alt: `${rest.name} in ${c.name.toLowerCase()}, ${seen}`, role, colour: c.name }))),
    colours: colours.map(c => ({ name: c.name, hex: c.hex, sizes: sizes.map((size, i) => [size, shelf(c.stock[i], i)]) })),
  };
}

export const products = [
  // ------------------------------------------------------------------ Run
  shoe({
    slug: 'ziglite-rush', name: 'ZigLite Rush', maker: 'Reebok', category: 'run', audience: 'women', price: 4650,
    short: 'A zigzag sole that you can see from across the road.',
    description: 'The sole is one long folded wave of foam. It squashes along its length when you land and opens again as you roll forward. Black mesh and leather on top, hot pink everywhere it moves.',
    facts: { Surface: 'Road', Cut: 'Low', Closure: 'Laces', Upper: 'Mesh with smooth overlays', Sole: 'Zigzag foam' }, scan: [27.3, 10.6, 13.0], sizes: women,
    colours: [colour('ziglite-rush', 'Black and hot pink', '#FF4FA3', [4, 7, 9, 8, 5, 2])], featured: true, popularity: 10, addedDaysAgo: 6,
  }),
  shoe({
    slug: 'ghost-6', name: 'Ghost 6', maker: 'Brooks', category: 'run', audience: 'women', price: 5200, was: 5900,
    short: 'The everyday one. Soft, even, no opinions about your stride.',
    description: 'A neutral daily trainer with a soft, even ride from heel to toe. The open mesh lets heat out, and the deep grooves across the front let the sole bend where your foot does.',
    facts: { Surface: 'Road', Cut: 'Low', Closure: 'Laces', Upper: 'Open mesh', Sole: 'Segmented rubber' }, scan: [28.4, 11.6, 10.6], sizes: women,
    colours: [colour('ghost-6', 'Midnight and pink', '#C21F5B', [2, 5, 6, 7, 3, 1])], featured: true, popularity: 8, addedDaysAgo: 34,
  }),
  shoe({
    slug: 'pureconnect-2', name: 'PureConnect 2', maker: 'Brooks', category: 'run', audience: 'unisex', price: 4400,
    short: 'The thinnest sole here. You feel the road.',
    description: 'Made for runners who want less shoe. A split at the big toe lets it move on its own, and a stretch band holds the middle of your foot without squeezing the laces.',
    facts: { Surface: 'Road', Cut: 'Low', Closure: 'Laces with a stretch band', Upper: 'Thin mesh', Sole: 'Split toe, very low' }, scan: [27.0, 10.0, 11.3], sizes: both,
    colours: [colour('pureconnect-2-green', 'Black and gecko green', '#5BE03A', [3, 4, 6, 5, 4, 3, 2, 1, 0, 0]), colour('pureconnect-2-blue', 'Black and bright blue', '#2F80E8', [0, 1, 2, 4, 6, 7, 8, 6, 3, 2])], popularity: 6, addedDaysAgo: 61,
  }),
  shoe({
    slug: 'pureflow-2', name: 'PureFlow 2', maker: 'Brooks', category: 'run', audience: 'women', price: 4300, was: 5100,
    short: 'Low and light, with a little more under you.',
    description: 'The softer sister of the PureConnect. It keeps the split toe and the stretch band and adds enough foam for longer runs. Royal purple, so nobody will borrow it by accident.',
    facts: { Surface: 'Road', Cut: 'Low', Closure: 'Laces with a stretch band', Upper: 'Mesh', Sole: 'Split toe, cushioned' }, scan: [28.7, 11.6, 12.0], sizes: women,
    colours: [colour('pureflow-2', 'Royal purple', '#6A2FC4', [3, 4, 5, 4, 2, 0])], popularity: 5, addedDaysAgo: 88,
  }),
  shoe({
    slug: 'glycerin-11', name: 'Glycerin 11', maker: 'Brooks', category: 'run', audience: 'men', price: 6400,
    short: 'The softest ride we have. Made for tired legs.',
    description: 'As much cushion as Brooks could fit under a road shoe. The printed upper has almost no seams to rub, and the wide base keeps you steady when the kilometres add up.',
    facts: { Surface: 'Road', Cut: 'Low', Closure: 'Laces', Upper: 'Printed mesh, few seams', Sole: 'Deep cushioning' }, scan: [30.5, 11.7, 13.6], sizes: men,
    colours: [colour('glycerin-11', 'Electric blue', '#2B66D9', [2, 4, 7, 8, 6, 3, 1])], popularity: 7, addedDaysAgo: 47,
  }),
  shoe({
    slug: 'adistar-boost', name: 'adistar Boost', maker: 'adidas', category: 'run', audience: 'men', price: 6900,
    short: 'Firm where you need it, a stripe of volt where you do not.',
    description: 'A supportive long-distance shoe with the springy white Boost foam inside its heel. The bright line around the edge is easy to spot in headlights.',
    facts: { Surface: 'Road', Cut: 'Low', Closure: 'Laces', Upper: 'Mesh with a welded cage', Sole: 'Boost foam heel' }, scan: [30.5, 10.8, 12.3], sizes: men,
    colours: [colour('adistar-boost', 'Graphite and volt', '#B8E032', [1, 3, 6, 6, 5, 3, 2])], popularity: 6, addedDaysAgo: 19,
  }),

  // ------------------------------------------------------------------ Court
  shoe({
    slug: 'crazy-8', name: 'Crazy 8', maker: 'adidas', category: 'court', audience: 'men', price: 7200,
    short: 'The 1997 shape with the big round feet.',
    description: 'First sold in 1997 as the shoe of a teenager called Kobe Bryant. The sole swells out into rounded pods that keep it level when you cut sideways. This pair is grey, violet and mint.',
    facts: { Surface: 'Indoor court', Cut: 'High', Closure: 'Laces', Upper: 'Synthetic leather', Sole: 'Wide rounded pods' }, scan: [30.6, 11.6, 21.4], sizes: men,
    colours: [colour('crazy-8', 'Grey, violet and mint', '#8A4FB0', [1, 3, 5, 6, 5, 4, 2])], featured: true, popularity: 9, addedDaysAgo: 11,
  }),
  shoe({
    slug: 'kamikaze-ii', name: 'Kamikaze II Mid', maker: 'Reebok', category: 'court', audience: 'men', price: 6800,
    short: 'Black and white teeth from the middle of the nineties.',
    description: 'Shawn Kemp wore the first ones in the 1995 season. The jagged panels run right down into the sole, so it looks like it is moving when it is standing still.',
    facts: { Surface: 'Indoor court', Cut: 'Mid', Closure: 'Laces', Upper: 'Leather', Sole: 'Rubber with side wings' }, scan: [29.4, 12.3, 19.0], sizes: men,
    colours: [colour('kamikaze-ii', 'White and night navy', '#26304A', [2, 3, 4, 7, 6, 3, 1])], featured: true, popularity: 8, addedDaysAgo: 25,
  }),
  shoe({
    slug: 'pump-omni-lite', name: 'Pump Omni Lite', maker: 'Reebok', category: 'court', audience: 'men', price: 7600,
    short: 'Press the tongue and the shoe grips your foot.',
    description: 'The button on the tongue really pumps air into a bladder around your ankle, and a small valve lets it out again. In the early nineties players did it before a big jump, mostly for show. All black here.',
    facts: { Surface: 'Indoor court', Cut: 'High', Closure: 'Laces and air pump', Upper: 'Leather and open net', Sole: 'Rubber cup' }, scan: [29.2, 11.6, 16.7], sizes: men,
    colours: [colour('pump-omni-lite', 'All black', '#17171B', [0, 2, 4, 5, 6, 2, 1])], popularity: 7, addedDaysAgo: 73,
  }),
  shoe({
    slug: 'd-rose-773-ii', name: 'D Rose 773 II', maker: 'adidas', category: 'court', audience: 'men', price: 5400, was: 6300,
    short: 'Named after a Chicago phone code.',
    description: '773 is the area code Derrick Rose grew up with. A light court shoe with a padded collar, his rose on the ankle and deep grooves in the sole for quick stops.',
    facts: { Surface: 'Indoor court', Cut: 'Mid', Closure: 'Laces', Upper: 'Textured synthetic', Sole: 'Grooved rubber' }, scan: [29.8, 11.3, 17.2], sizes: men,
    colours: [colour('d-rose-773-ii-maroon', 'Maroon and black', '#5E1626', [2, 4, 6, 7, 5, 3, 0]), colour('d-rose-773-ii-grey', 'Steel grey', '#7D838C', [1, 2, 5, 5, 4, 2, 1])], popularity: 6, addedDaysAgo: 52,
  }),
  shoe({
    slug: 'd-rose-englewood-ii', name: 'D Rose Englewood II', maker: 'adidas', category: 'court', audience: 'men', price: 4700,
    short: 'The low one, with green laces.',
    description: 'Englewood is the part of Chicago Derrick Rose comes from. Same grooved sole as the 773, cut below the ankle so it works outside too. Grey and purple with green laces.',
    facts: { Surface: 'Court and street', Cut: 'Low', Closure: 'Laces', Upper: 'Smooth synthetic', Sole: 'Grooved rubber' }, scan: [30.7, 11.5, 13.5], sizes: men,
    colours: [colour('d-rose-englewood-ii', 'Grey, purple and green', '#5B4A7A', [3, 4, 4, 5, 3, 2, 2])], popularity: 4, addedDaysAgo: 96,
  }),
  shoe({
    slug: 'top-ten-hi', name: 'Top Ten Hi', maker: 'adidas', category: 'court', audience: 'unisex', price: 5600,
    short: 'The court shoe your uncle still talks about.',
    description: 'adidas asked ten of the best basketball players of 1979 what they wanted. They got a tall padded collar, three stripes and a grippy flat sole. It has looked right ever since.',
    facts: { Surface: 'Court and street', Cut: 'High', Closure: 'Laces', Upper: 'Leather', Sole: 'Flat rubber cup' }, scan: [30.1, 10.5, 16.9], sizes: both,
    colours: [colour('top-ten-hi-red', 'Signal red', '#D3202F', [2, 3, 5, 6, 6, 7, 6, 4, 2, 1]), colour('top-ten-hi-navy', 'Navy', '#26345A', [1, 2, 3, 4, 5, 5, 6, 5, 3, 0])], featured: true, popularity: 9, addedDaysAgo: 3,
  }),

  // ------------------------------------------------------------------ Street
  shoe({
    slug: 'superstar-clr', name: 'Superstar CLR', maker: 'adidas', category: 'street', audience: 'unisex', price: 5300,
    short: 'The shell toe, on a sole you can almost see through.',
    description: 'It began as a basketball shoe in 1969 and ended up everywhere else. This one is deep green with orange stripes, and the cloudy sole lights up when the light is behind it.',
    facts: { Cut: 'Low', Closure: 'Laces', Upper: 'Leather with a rubber shell toe', Sole: 'Translucent rubber cup' }, scan: [29.2, 10.2, 11.7], sizes: both,
    colours: [colour('superstar-clr', 'Deep green and orange', '#1F6B5C', [2, 4, 5, 7, 7, 6, 6, 4, 2, 1])], featured: true, popularity: 9, addedDaysAgo: 28,
  }),
  shoe({
    slug: 'samoa', name: 'Samoa', maker: 'adidas', category: 'street', audience: 'unisex', price: 4200,
    short: 'Three thin stripes and a rubber toe.',
    description: 'An early eighties training shoe with a rubber bumper around the toe. The black pair is cut from one piece and outlined in blue. The green pair is plain leather with navy stripes.',
    facts: { Cut: 'Low', Closure: 'Laces', Upper: 'Leather', Sole: 'Rubber with a toe bumper' }, scan: [29.2, 9.9, 11.4], sizes: both,
    colours: [colour('samoa-black', 'Black and neon blue', '#3D63E0', [2, 3, 4, 6, 7, 7, 5, 4, 2, 1]), colour('samoa-green', 'Olive green', '#5A6B3A', [0, 2, 3, 4, 4, 5, 3, 2, 1, 1])], popularity: 7, addedDaysAgo: 40,
  }),
  shoe({
    slug: 'samba-hemp', name: 'Samba Hemp', maker: 'adidas', category: 'street', audience: 'unisex', price: 4900,
    short: 'The oldest idea in the shop, in brown.',
    description: 'The Samba was first made so footballers could train on frozen ground. This one swaps the usual black for brown and hemp, down to the sole.',
    facts: { Cut: 'Low', Closure: 'Laces', Upper: 'Leather and suede', Sole: 'Gum rubber' }, scan: [29.0, 10.2, 11.0], sizes: both,
    colours: [colour('samba-hemp', 'Dark hemp', '#6B4B35', [1, 3, 5, 6, 6, 8, 7, 4, 3, 2])], popularity: 8, addedDaysAgo: 67,
  }),
  shoe({
    slug: 'zx-700', name: 'ZX 700', maker: 'adidas', category: 'street', audience: 'unisex', price: 5100, was: 5800,
    short: 'A runner from the eighties with a colour for each mood.',
    description: 'A running shoe from the middle of the eighties, now for walking. The two-tone heel clip holds you steady. Three colours, and none of them are quiet.',
    facts: { Cut: 'Low', Closure: 'Laces', Upper: 'Suede and nylon', Sole: 'Foam with a small lugged edge' }, scan: [29.3, 10.4, 13.3], sizes: both,
    colours: [colour('zx700-black', 'Black, orange and yellow', '#F07A2A', [1, 2, 4, 5, 6, 6, 5, 3, 2, 0]), colour('zx700-maroon', 'Maroon and yellow', '#7A1F3A', [2, 2, 3, 4, 4, 5, 4, 2, 1, 1]), colour('zx700-white', 'White, teal and coral', '#2E8C80', [3, 4, 6, 6, 5, 4, 3, 1, 0, 0])], popularity: 8, addedDaysAgo: 22,
  }),
  shoe({
    slug: 'tzx-runner', name: 'TZX Runner', maker: 'adidas', category: 'street', audience: 'men', price: 5700,
    short: 'Ultraviolet from heel to toe.',
    description: 'An old ZX sole under a smooth moulded top. The purple is as strong as it looks here, and it holds that way under street lights.',
    facts: { Cut: 'Low', Closure: 'Laces', Upper: 'Moulded synthetic', Sole: 'Foam with a lugged edge' }, scan: [29.3, 10.3, 14.6], sizes: men,
    colours: [colour('tzx-runner', 'Ultraviolet and black', '#5B1FC9', [2, 3, 4, 6, 4, 2, 1])], popularity: 6, addedDaysAgo: 15,
  }),
  shoe({
    slug: 'dragon', name: 'Dragon', maker: 'adidas', category: 'street', audience: 'women', price: 3700,
    short: 'A slim seventies racer with pink stripes.',
    description: 'Light, narrow and flat, the way racing shoes were in the seventies. Navy suede around the edge, grey in the middle, pink across it.',
    facts: { Cut: 'Low', Closure: 'Laces', Upper: 'Nylon and suede', Sole: 'Thin rubber' }, scan: [26.3, 8.9, 10.8], sizes: women,
    colours: [colour('dragon', 'Grey, navy and pink', '#E787C0', [5, 7, 8, 6, 4, 2])], popularity: 7, addedDaysAgo: 54,
  }),
  shoe({
    slug: 'gl-6000', name: 'GL 6000', maker: 'Reebok', category: 'street', audience: 'men', price: 4500,
    short: 'Black, with a purple secret at the heel.',
    description: 'A mid eighties running shoe that found its real job on the street. The heel piece that used to keep runners straight is now the best part of it.',
    facts: { Cut: 'Low', Closure: 'Laces', Upper: 'Leather and mesh', Sole: 'Two-part foam' }, scan: [29.3, 11.2, 12.8], sizes: men,
    colours: [colour('gl-6000', 'Black and purple', '#4B2E83', [1, 4, 5, 6, 5, 3, 2])], popularity: 6, addedDaysAgo: 81,
  }),
  shoe({
    slug: 'classic-leather', name: 'Classic Leather R12', maker: 'Reebok', category: 'street', audience: 'unisex', price: 4100,
    short: 'White leather. That is the whole idea.',
    description: 'In the range since 1983. Soft white leather, a grey sole and a patch of check at the heel. Keep a cloth nearby.',
    facts: { Cut: 'Low', Closure: 'Laces', Upper: 'Soft leather', Sole: 'Moulded foam and rubber' }, scan: [28.9, 11.0, 11.6], sizes: both,
    colours: [colour('classic-leather', 'White', '#F2F3F5', [4, 6, 8, 9, 9, 8, 7, 5, 3, 2])], popularity: 9, addedDaysAgo: 110,
  }),
  shoe({
    slug: 'js-wings-2', name: 'JS Wings 2.0', maker: 'adidas', category: 'street', audience: 'unisex', price: 9800,
    short: 'They have wings. We do not know what else to tell you.',
    description: 'Jeremy Scott put wings on a high top in 2008 and people are still turning around to look. The laces run through the feathers, so the wings hold when you walk. Black all over.',
    facts: { Cut: 'High', Closure: 'Laces through the wings', Upper: 'Textured leather', Sole: 'Flat rubber cup' }, scan: [35.3, 10.7, 18.4], sizes: both,
    colours: [colour('js-wings-2', 'Black flag', '#1B1B20', [0, 1, 2, 2, 3, 3, 2, 1, 1, 0])], featured: true, popularity: 5, addedDaysAgo: 8,
  }),
  shoe({
    slug: 'freestyle-hi', name: 'Freestyle Hi', maker: 'Reebok', category: 'street', audience: 'women', price: 3900,
    short: 'Two straps, one small pink square.',
    description: 'The 1982 aerobics shoe, one of the first sports shoes made for women. Soft black leather, two straps at the ankle and a white sole.',
    facts: { Cut: 'High', Closure: 'Laces and two straps', Upper: 'Soft leather', Sole: 'Thin rubber cup' }, scan: [26.0, 9.2, 12.9], sizes: women,
    colours: [colour('freestyle-hi', 'Black and white', '#202024', [4, 6, 7, 5, 3, 1])], popularity: 6, addedDaysAgo: 58,
  }),

  // ------------------------------------------------------------------ Trail
  shoe({
    slug: 'terrex-fast-x', name: 'Terrex Fast X GTX', maker: 'adidas', category: 'trail', audience: 'men', price: 8900,
    short: 'Waterproof, quick to close, hard to slip in.',
    description: 'A light hiking shoe with a Gore-Tex lining. One pull on the cord tightens the whole foot, and the rubber is made for wet rock.',
    facts: { Surface: 'Rock and mud', Cut: 'Mid', Closure: 'One-pull cord', Upper: 'Woven, Gore-Tex lining', Sole: 'Deep lugs' }, scan: [30.7, 11.4, 15.5], sizes: men,
    colours: [colour('terrex-fast-x', 'Black and moss', '#4C5134', [1, 3, 4, 5, 5, 3, 2])], popularity: 5, addedDaysAgo: 36,
  }),
  shoe({
    slug: 'terrex-fast-r', name: 'Terrex Fast R', maker: 'adidas', category: 'trail', audience: 'men', price: 7900, was: 8800,
    short: 'The low, quick one for dry hills.',
    description: 'The same cord and the same grip as the Fast X in a lower, lighter shoe. It says FAST on the side, in case you forget.',
    facts: { Surface: 'Rock and gravel', Cut: 'Low', Closure: 'One-pull cord', Upper: 'Ripstop and film', Sole: 'Deep lugs' }, scan: [30.4, 11.2, 13.1], sizes: men,
    colours: [colour('terrex-fast-r', 'Solar blue', '#1E66C8', [2, 2, 5, 6, 4, 3, 1])], popularity: 5, addedDaysAgo: 70,
  }),
  shoe({
    slug: 'cascadia-8', name: 'Cascadia 8', maker: 'Brooks', category: 'trail', audience: 'women', price: 5900,
    short: 'Four little pivots that keep you upright.',
    description: 'The red wedges in the sole tilt on their own when the ground does, so your ankle does not have to. A trail shoe for people who look at the view instead of their feet.',
    facts: { Surface: 'Trail', Cut: 'Low', Closure: 'Laces', Upper: 'Close mesh, keeps grit out', Sole: 'Lugs with four pivots' }, scan: [25.5, 10.1, 12.2], sizes: women,
    colours: [colour('cascadia-8', 'Aqua and hibiscus', '#3E95BE', [3, 5, 5, 4, 2, 1])], featured: true, popularity: 6, addedDaysAgo: 17,
  }),

  // ------------------------------------------------------------------ Boots
  shoe({
    slug: 'martin-wedge', name: 'Martin Wedge Lace Boot', maker: 'Cole Haan', category: 'boots', audience: 'men', price: 11800,
    short: 'A black boot with a pale line around it.',
    description: 'Smooth black leather over a flat wedge sole, with a welt left in its natural colour. Seven pairs of eyelets and a pull tab at the back.',
    facts: { Cut: 'Ankle', Closure: 'Laces', Upper: 'Smooth leather', Sole: 'Light wedge, stitched welt' }, scan: [29.7, 11.4, 20.5], sizes: men,
    colours: [colour('martin-wedge', 'Black', '#1D1D1F', [1, 2, 4, 5, 4, 2, 1])], featured: true, popularity: 6, addedDaysAgo: 13,
  }),
  shoe({
    slug: 'bailey-button', name: 'Bailey Button', maker: 'UGG', category: 'boots', audience: 'women', price: 10900,
    short: 'One button, very warm feet.',
    description: 'Black leather outside, sheepskin inside, one wooden button on an elastic loop. Fold the cuff down if you are indoors and refuse to take them off.',
    facts: { Cut: 'Mid calf', Closure: 'Button and loop', Upper: 'Leather, sheepskin lining', Sole: 'Light foam' }, scan: [28.2, 11.2, 23.7], sizes: women,
    colours: [colour('bailey-button', 'Black', '#121216', [2, 3, 5, 4, 2, 1])], popularity: 6, addedDaysAgo: 30,
  }),
  shoe({
    slug: 'stormbuck-chukka', name: 'Stormbuck Chukka', maker: 'Timberland', category: 'boots', audience: 'men', price: 7400,
    short: 'Two eyelets and good leather.',
    description: 'A short boot for days that start at work and end somewhere else. Olive brown leather that gets better with scratches.',
    facts: { Cut: 'Ankle', Closure: 'Two pairs of eyelets', Upper: 'Oiled leather', Sole: 'Stitched rubber' }, scan: [30.7, 11.3, 11.6], sizes: men,
    colours: [colour('stormbuck-chukka', 'Olive brown', '#7A5E36', [2, 4, 5, 5, 4, 2, 0])], popularity: 5, addedDaysAgo: 92,
  }),
  shoe({
    slug: 'newmarket-boot', name: 'Newmarket 6 Inch', maker: 'Timberland', category: 'boots', audience: 'men', price: 8600,
    short: 'The work boot, on its day off, in red.',
    description: 'The six inch boot everybody knows, on a flat white sneaker sole. The black padded collar is the only quiet part.',
    facts: { Cut: 'Ankle', Closure: 'Laces', Upper: 'Leather, padded collar', Sole: 'White rubber cup' }, scan: [29.4, 10.7, 21.2], sizes: men,
    colours: [colour('newmarket-boot', 'Brick red', '#A81E22', [1, 3, 4, 6, 4, 3, 1])], featured: true, popularity: 7, addedDaysAgo: 5,
  }),

  // ------------------------------------------------------------------ Heels and flats
  shoe({
    slug: 'chelsea-block-heel', name: 'Chelsea Low', maker: 'Cole Haan', category: 'heels', audience: 'women', price: 8200,
    short: 'A block heel in the colour of this whole shop.',
    description: 'A plain pump with a square heel low enough to walk home in. Magenta leather, nothing else on it, nothing else needed.',
    facts: { Heel: 'Low block', Closure: 'Slip on', Upper: 'Smooth leather', Sole: 'Leather' }, scan: [25.7, 8.5, 12.3], sizes: women,
    colours: [colour('chelsea-block-heel', 'Magenta', '#B3126B', [3, 5, 6, 5, 3, 1])], featured: true, popularity: 7, addedDaysAgo: 2,
  }),
  shoe({
    slug: 'chelsea-high', name: 'Chelsea High', maker: 'Cole Haan', category: 'heels', audience: 'women', price: 9400,
    short: 'Leopard in front, black behind.',
    description: 'The tall version, in a leopard print with a straight black heel. The point at the toe is soft, so it is kinder than it looks.',
    facts: { Heel: 'High block', Closure: 'Slip on', Upper: 'Printed calf hair', Sole: 'Leather' }, scan: [24.1, 8.7, 17.2], sizes: women,
    colours: [colour('chelsea-high', 'Leopard', '#A9782F', [2, 4, 4, 3, 1, 0])], popularity: 5, addedDaysAgo: 44,
  }),
  shoe({
    slug: 'kaitlin-ballet', name: 'Kaitlin Ballet', maker: 'Tory Burch', category: 'heels', audience: 'women', price: 12600,
    short: 'Quilted, flat, gold at the toe.',
    description: 'A soft quilted flat that folds in half and fits in a bag, for the way back. The gold cap takes the knocks.',
    facts: { Heel: 'Flat', Closure: 'Slip on', Upper: 'Quilted leather, gold cap', Sole: 'Thin rubber' }, scan: [26.1, 8.8, 7.4], sizes: women,
    colours: [colour('kaitlin-ballet', 'Black and gold', '#C2A35A', [2, 3, 5, 5, 3, 2])], popularity: 6, addedDaysAgo: 27,
  }),
];

/** Small things that can go in the box. One choice from each group. */
export const extras = [
  { slug: 'reflective-laces-run', group: 'Laces', name: 'Reflective laces', detail: 'Grey by day, white in headlights.', price: 140, needs: 'none', category: 'run', sort: 1 },
  { slug: 'reflective-laces-trail', group: 'Laces', name: 'Reflective laces', detail: 'Grey by day, white in headlights.', price: 140, needs: 'none', category: 'trail', sort: 2 },
  { slug: 'rain-spray', group: 'Care', name: 'Rain spray', detail: '150 ml, for leather, suede and mesh.', price: 260, needs: 'none', category: null, sort: 3 },
  { slug: 'cedar-trees', group: 'Care', name: 'Cedar shoe trees', detail: 'Keep the shape, take the damp out.', price: 520, needs: 'none', category: 'boots', sort: 4 },
  { slug: 'insoles', group: 'Fit', name: 'Cushioned insoles', detail: 'A softer step, half a size less room.', price: 340, needs: 'none', category: null, sort: 5 },
  { slug: 'gift-note', group: 'Gift', name: 'Gift wrap with your note', detail: 'Black paper, your words on the card.', price: 90, needs: 'text', category: null, sort: 6 },
];

export const promos = [
  { code: 'NIGHT10', kind: 'percent', value: 10, min_subtotal: 0, startsDaysAgo: 90, endsInDays: 60, max_uses: null, once_per_customer: false, note: '10% off everything' },
  { code: 'FIRST300', kind: 'fixed', value: 300, min_subtotal: 3000, startsDaysAgo: 60, endsInDays: 90, max_uses: 200, once_per_customer: true, note: 'EGP 300 off your first order' },
  { code: 'LASTMETRO', kind: 'delivery', value: 0, min_subtotal: 2500, startsDaysAgo: 30, endsInDays: 30, max_uses: null, once_per_customer: false, note: 'Free delivery' },
  { code: 'SUMMER25', kind: 'percent', value: 25, min_subtotal: 0, startsDaysAgo: 200, endsInDays: -60, max_uses: null, once_per_customer: false, note: '25% off, summer only' },
  { code: 'NEWYEAR', kind: 'percent', value: 15, min_subtotal: 4000, startsDaysAgo: -7, endsInDays: 21, max_uses: 150, once_per_customer: true, note: '15% off for the new year' },
];

// The sample team, for trying the shop. Their passwords are not in the code: see server/lib/logins.js.
export const staff = [
  { first_name: 'Nour', last_name: 'Fathy', email: 'owner@midnightmile.test', role: 'owner' },
  { first_name: 'Karim', last_name: 'Adel', email: 'manager@midnightmile.test', role: 'manager' },
  { first_name: 'Hana', last_name: 'Samir', email: 'staff@midnightmile.test', role: 'staff' },
];

export const settings = { deliveryFee: 90, freeDeliveryFrom: 6000, announcement: 'Free delivery across Egypt from EGP 6,000' };
