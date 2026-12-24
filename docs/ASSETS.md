# Art inventory

Original oven arch, three cuts and flame, Damanhour postmark, cancellation strokes, sketch accents and underline are local vector work. Decorative art has no spoken label. The mark is paired with a text link and doubles as the favicon. The site uses Fontsource packages with their included OFL licenses, loading only Arabic Alexandria and Noto Sans Arabic, Latin Archivo Black and Archivo.

| Key | Intended framing | English alt | Arabic alt |
| --- | --- | --- | --- |
| hero | 9:8, center the pie and preserve the slice at lower right | Wood-fired margherita with one slice pulled away | بيتزا مارجريتا على الحطب وشريحة مسحوبة منها |
| margherita | 5:4 center | Margherita with fresh basil | مارجريتا بالريحان الفريش |
| pepperoni | 5:4 center | Beef pepperoni with mozzarella | بيبروني بقري بالموتزاريلا |
| bbq | 5:4 center | BBQ chicken with red onion | فراخ باربكيو بالبصل الأحمر |

Reserve different photography for each remaining dish. Use a readable price list until those shots exist. Stage 2 needs five 4:5 kitchen photographs, a box, scooter and ingredient drawings. Social artwork follows during final polish.

## Stage 1 sources and delivery

The four food cutouts were generated specifically for this fictional portfolio with the built-in image generator. The exact prompts are in artwork/prompts.json. No third-party restaurant photographs, hotlinks or reference screenshots are included. Generated assets are subject to the applicable generation terms. No claim of exclusivity or verified product likeness is made.

| Key | Original PNG | Framed PNG | Local WebP files |
| --- | --- | --- | --- |
| hero | artwork/hero.png | artwork/hero-pizza.png | public/images/hero-pizza-{640,960,1254}.webp |
| margherita | artwork/margherita.png | artwork/menu-margherita.png | public/images/menu-margherita-{320,640}.webp |
| pepperoni | artwork/pepperoni.png | artwork/menu-pepperoni.png | public/images/menu-pepperoni-{320,640}.webp |
| bbq | artwork/bbq.png | artwork/menu-bbq.png | public/images/menu-bbq-{320,640}.webp |

The 1800 × 1600 hero master is padded and resampled from a 1254 × 1254 transparent original. The site uses square exports from the original to retain exact slice alignment. The two complementary CSS clips use a common cut line measured in the alpha gap. The base and wedge reference one file, with the shadow on the combined silhouette. The herb sketch is an independent SVG. No toppings are warped. At rest the separated wedge is visible even with motion disabled. Mobile uses its own positioning and a 960px maximum source. Menu masters are 1000 × 800. Sharp regenerates framed PNGs and responsive exports.

Fallbacks are real translated alt text, reserved image space and ordinary text menus. The postmark, herb, rays, underline, grain and paper edge are decorative. The logo link carries the translated store and home labels. SVG sources live in components/Graphics.tsx, components/Herb.tsx, components/Hero.tsx, app/icon.svg, public/grain.svg and public/edge.svg. All are original project artwork.

Fontsource packages ship local subsets of Alexandria 800, Noto Sans Arabic variable, Archivo variable and Archivo Black 400. The licenses reside in each installed font package under node_modules/@fontsource or node_modules/@fontsource-variable. Fallbacks include Tahoma, Arial and sans-serif.

## Stage 2 photographs

The built-in image generator produced 14 additional original food photographs for this fictional concept under the same generation terms. Exact prompts live in artwork/stage-two.json. The contact sheet is docs/review-stage2/photos.png. No restaurant imagery was copied. English and Arabic alt strings are kept in messages/en.json and messages/ar.json at the keys below. The translated text and price remain available if any image fails.

| File stem | Ratio and focus | Alt key in both locales |
| --- | --- | --- |
| story-dough | 4:5 hands and dough, lower center | steps.dough.alt |
| story-sauce | 4:5 ladle and spiral, lower center | steps.sauce.alt |
| story-toppings | 4:5 falling cheese, center | steps.toppings.alt |
| story-fire | 4:5 peel at oven, center | steps.fire.alt |
| story-finish | 4:5 lifted wedge, center | steps.finish.alt |
| menu-vegetables | 5:4 center | items.vegetables.alt |
| menu-cheese | 5:4 center | items.cheese.alt |
| menu-sausage | 5:4 center | items.sausage.alt |
| menu-bread | 5:4 center | items.bread.alt |
| menu-wedges | 5:4 center | items.wedges.alt |
| menu-lemonade | 5:4 center | items.lemonade.alt |
| menu-cola | 5:4 center | items.cola.alt |
| menu-tiramisu | 5:4 center | items.tiramisu.alt |
| menu-cake | 5:4 center | items.cake.alt |

For each stem, artwork/originals/{stem}.png is the generator output. artwork/{stem}.png is a fitted 1200 × 1500 story or 1000 × 800 dish master. Resampling adds no extra captured detail. Public exports use public/images/{stem}-{width}.webp at widths 480 and 960 for stories and 320 and 640 for menu products. Mobile story frames use a square crop weighted toward the hands and dough. The same base photo scales with selected diameter. Extras update labels and pricing only. The five frames are separate stills with native scrolling and a 300ms desktop crossfade. Mobile and reduced motion retain each image with its caption.

The box, lid stamp, path and scooter in components/DeliveryArt.tsx are custom decorative SVGs. Their textual equivalents are ordinary HTML in the branch section. The scene remains readable when motion is unavailable.
