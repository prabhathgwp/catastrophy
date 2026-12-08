export type ProductCategory = "Living" | "Dining" | "Wellness" | "Play";

export interface AffiliateProduct {
  id: string;
  slug: string;
  asin: string;
  name: string;
  brand: string;
  category: ProductCategory;
  priceTier: "Budget-Friendly" | "Mid-Range" | "Premium";
  badge?: "Top Pick" | "Best Budget" | "Best Premium" | "Editor's Pick";
  image: string;
  amazonUrl: string;
  shortDescription: string;
  editorNote: string;
  bestFor: string[];
  features: string[];
  whoItsFor: string;
}

export const PRODUCTS: AffiliateProduct[] = [
  {
    "id": "catstages-tower-of-tracks",
    "slug": "catstages-tower-of-tracks",
    "asin": "B00DT2WL26",
    "name": "Catstages Tower of Tracks Interactive Cat Toy",
    "brand": "Catstages",
    "category": "Play",
    "priceTier": "Budget-Friendly",
    "badge": "Top Pick",
    "image": "/images/prod-toys.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B00DT2WL26?tag=catastrophy02-20",
    "shortDescription": "A remarkably simple three-tier ball track that keeps solo indoor cats batting and swatting for months with zero batteries or electronics to wear out.",
    "editorNote": "When we researched tens of thousands of long-term owner reviews for solo indoor toys, the Catstages Tower of Tracks stood out for one practical reason: almost nothing on it can break. While motorized toys often lose momentum after a few weeks of battery drain or hair tangles, a stacked gravity-and-momentum ball track responds instantly every time a cat taps it.",
    "bestFor": [
      "Indoor Cats",
      "Kittens",
      "Solo Play",
      "Multi-Cat Homes"
    ],
    "features": [
      "Three stacked circular tracks holding brightly colored spinning balls",
      "Closed safety bar across the center opening to prevent paws from getting trapped",
      "Non-slip base pads that reduce sliding on hardwood and tile floors",
      "Compact 10-inch footprint that fits neatly beside a sofa or bookshelf",
      "Zero batteries, motors, or delicate parts required for daily play"
    ],
    "whoItsFor": "Owners of energetic kittens, curious indoor cats, or multi-cat households who want a low-maintenance solo toy that stays safely in one spot."
  },
  {
    "id": "go-cat-da-bird-feather-wand",
    "slug": "go-cat-da-bird-feather-wand",
    "asin": "B000F9JJJE",
    "name": "Go Cat Da Bird Feather Teaser Wand",
    "brand": "Go Cat",
    "category": "Play",
    "priceTier": "Budget-Friendly",
    "badge": "Best Budget",
    "image": "/images/article-play.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B000F9JJJE?tag=catastrophy02-20",
    "shortDescription": "Widely regarded by cat owners as the most realistic flight-mimicking wand toy, ideal for structured evening play sessions that trigger healthy hunting instincts.",
    "editorNote": "Across feline behavior discussions and thousands of buyer reviews, the Go Cat Da Bird consistently outperforms generic feather sticks because of physics rather than gimmicks. Its swivel-mounted feather bundle spins rapidly on a thin nylon line, replicating the erratic dart and flutter of a real bird.",
    "bestFor": [
      "Interactive Play",
      "High-Energy Cats",
      "Overweight Indoor Cats",
      "Shy Cats"
    ],
    "features": [
      "Aerodynamic natural feather attachment mounted on a swivel clasp that spins in mid-air",
      "Lightweight 36-inch fiberglass pole offers wide reach across living rooms",
      "Replaceable feather refills snap onto the clasp without buying a whole new wand",
      "Produces a faint fluttering sound as it arcs through the air"
    ],
    "whoItsFor": "Cat parents willing to spend 10 to 15 minutes a day running interactive hunt-catch-eat sessions to burn off evening energy."
  },
  {
    "id": "cat-amazing-interactive-treat-maze",
    "slug": "cat-amazing-interactive-treat-maze",
    "asin": "B009R3SFBC",
    "name": "Cat Amazing Classic Interactive Treat Maze",
    "brand": "Cat Amazing",
    "category": "Play",
    "priceTier": "Budget-Friendly",
    "image": "/images/prod-toys.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B009R3SFBC?tag=catastrophy02-20",
    "shortDescription": "A clever multi-chamber cardboard puzzle box that turns dry kibble or small toys into a rewarding mental foraging workout.",
    "editorNote": "Mental fatigue is often just as valuable as physical sprinting for indoor cats, and our research into puzzle enrichment repeatedly pointed to the Cat Amazing Classic Treat Maze. Instead of a single shallow tray, it divides its interior into three progressive chambers so cats learn to drag items from harder alcoves toward larger exit holes.",
    "bestFor": [
      "Bored Indoor Cats",
      "Fast Eaters",
      "Mental Enrichment",
      "Kittens"
    ],
    "features": [
      "Three distinct difficulty sections (Beginner, Intermediate, and Advanced) inside one box",
      "Made from heavy-duty, recyclable corrugated cardboard with plant-based inks",
      "Strategic paw cutouts encourage fishing, scooping, and problem-solving",
      "Folds together without glue, tape, or tools in a few minutes"
    ],
    "whoItsFor": "Smart, easily bored indoor cats that finish meals in seconds or wake owners early looking for mental stimulation."
  },
  {
    "id": "pawz-road-collapsible-cat-play-tunnel",
    "slug": "pawz-road-collapsible-cat-play-tunnel",
    "asin": "B0C36RQR4C",
    "name": "PAWZ Road 51-Inch Collapsible Cat Play Tunnel",
    "brand": "PAWZ Road",
    "category": "Play",
    "priceTier": "Mid-Range",
    "badge": "Best Premium",
    "image": "/images/article-play.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B0C36RQR4C?tag=catastrophy02-20",
    "shortDescription": "A roomier, soft-lined collapsible tunnel that doubles as an ambush runway during zoomies and a quiet hideout for shy cats, then folds flat for storage.",
    "editorNote": "Ambush play sits right at the heart of feline hunting behavior, and a long tunnel gives indoor cats a safe way to stalk, hide, and burst out during evening bursts of energy. In our comparison of collapsible tunnels, the PAWZ Road 51-inch model stood out for its softer fabric finish and wider entry diameter.",
    "bestFor": [
      "Shy Cats",
      "Apartment Living",
      "Multi-Cat Chase Games",
      "Large Cats"
    ],
    "features": [
      "Generous 51-inch length with a wide diameter accommodating larger adult cats",
      "Soft suede-like exterior with crinkle sound lining and center peekaboo hole",
      "Spring-steel wire frame pops open immediately and folds down flat",
      "Hanging pom-pom toy at the entrance for batting and ambush play"
    ],
    "whoItsFor": "Apartment cat owners and multi-cat households looking for an ambush play tunnel that blends into home decor and stows away easily."
  },
  {
    "id": "smartcat-ultimate-scratching-post",
    "slug": "smartcat-ultimate-scratching-post",
    "asin": "B000634MH8",
    "name": "SmartCat Ultimate Scratching Post (32-Inch)",
    "brand": "SmartCat",
    "category": "Living",
    "priceTier": "Premium",
    "badge": "Top Pick",
    "image": "/images/prod-tower.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B000634MH8?tag=catastrophy02-20",
    "shortDescription": "The benchmark tall vertical scratching post: 32 inches of tightly woven fibrous sisal on a heavy 16x16-inch base that refuses to wobble under large cats.",
    "editorNote": "Most cats reject store-bought scratching posts for two predictable reasons: the post is too short for a full vertical stretch, or it wobbles the moment they dig their claws in. Across thousands of verified buyer reviews spanning years of use, the SmartCat Ultimate Scratching Post solves both problems decisively.",
    "bestFor": [
      "Large Cats",
      "Full-Body Stretchers",
      "Furniture Protection",
      "Multi-Cat Homes"
    ],
    "features": [
      "Full 32-inch vertical height lets even large cats stretch completely upward",
      "Woven fibrous sisal fabric instead of loose wound rope for longer durability",
      "Heavy 16 x 16 inch wooden base minimizes tipping and rocking",
      "Simple two-screw assembly takes only a couple of minutes"
    ],
    "whoItsFor": "Any cat owner tired of replacing flimsy, short scratching posts—especially households with large cats or sofa-arm scratchers."
  },
  {
    "id": "petfusion-ultimate-cat-scratcher-lounge",
    "slug": "petfusion-ultimate-cat-scratcher-lounge",
    "asin": "B004X6UEH6",
    "name": "PetFusion Ultimate Cat Scratcher Lounge",
    "brand": "PetFusion",
    "category": "Living",
    "priceTier": "Mid-Range",
    "image": "/images/prod-lounger.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B004X6UEH6?tag=catastrophy02-20",
    "shortDescription": "A sleek, reversible infinity-curve cardboard lounge that satisfies horizontal scratchers and doubles as a sculptural afternoon napping bench.",
    "editorNote": "Not every cat wants to reach vertically—many prefer horizontal or angled scratching surfaces that mimic fallen logs. In our research of cardboard scratchers, the PetFusion Ultimate Cat Scratcher Lounge consistently earns long-term loyalty because its dense corrugated layers hold up far longer than flimsy disposable pads.",
    "bestFor": [
      "Horizontal Scratchers",
      "Loungers",
      "Large Cats",
      "Design-Conscious Homes"
    ],
    "features": [
      "Generous 34-inch curved infinity shape built from dense recycled corrugated cardboard",
      "Fully reversible design doubles usable scratching lifespan when one side wears down",
      "Non-toxic cornstarch glue construction with no chemical odors",
      "Includes organic catnip pouch to encourage immediate exploration"
    ],
    "whoItsFor": "Cats that love scratching rugs, carpets, or low ottomans and enjoy curling up on cardboard right afterward."
  },
  {
    "id": "yaheetech-54-inch-cat-tree-tower",
    "slug": "yaheetech-54-inch-cat-tree-tower",
    "asin": "B07RYMM738",
    "name": "Yaheetech 54-Inch Multi-Level Cat Tree Tower",
    "brand": "Yaheetech",
    "category": "Living",
    "priceTier": "Premium",
    "badge": "Best Premium",
    "image": "/images/prod-tower.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B07RYMM738?tag=catastrophy02-20",
    "shortDescription": "A well-balanced 54-inch multi-level climbing tower packed with sisal posts, twin condos, and three top perches for vertical territory without overwhelming a room.",
    "editorNote": "Vertical space expands an indoor cat's territory dramatically, reducing stress in smaller homes and multi-cat apartments. Looking across owner reviews of mid-sized cat trees, the Yaheetech 54-Inch Multi-Level Cat Tree stands out for combining a modest floor footprint with plenty of elevated lookout spots.",
    "bestFor": [
      "Multi-Cat Homes",
      "Climbers",
      "Window Watchers",
      "Kittens & Adults"
    ],
    "features": [
      "54-inch height featuring three elevated padded perches and two enclosed condos",
      "Multiple sisal-wrapped posts plus a sisal scratching ramp",
      "Engineered wood frame covered in soft plush fabric with included wall anti-tip strap",
      "Compact 20 x 20 inch base footprint suits apartments and corners"
    ],
    "whoItsFor": "Single- or two-cat homes with average-sized climbers who want elevated window perches, cozy hideaways, and vertical play in one piece."
  },
  {
    "id": "smartykat-superscratcher-double-wide",
    "slug": "smartykat-superscratcher-double-wide",
    "asin": "B0BRBTSK74",
    "name": "SmartyKat SuperScratcher+ Double Wide Corrugated Scratcher",
    "brand": "SmartyKat",
    "category": "Living",
    "priceTier": "Budget-Friendly",
    "badge": "Best Budget",
    "image": "/images/article-sanctuary.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B0BRBTSK74?tag=catastrophy02-20",
    "shortDescription": "An affordable, extra-wide corrugated scratcher that makes it easy to place a scratching outlet in every room your cat visits.",
    "editorNote": "Behaviorists often note that having scratching surfaces in every main living zone is just as important as buying one expensive tower. The SmartyKat SuperScratcher+ Double Wide fills that exact gap: it offers twice the width of standard narrow pads so your cat can plant both paws solidly without flipping the board.",
    "bestFor": [
      "Budget Setups",
      "Horizontal Scratchers",
      "Kittens",
      "Multi-Room Placement"
    ],
    "features": [
      "Double-wide horizontal scratching surface accommodates wider stances and sprawling naps",
      "Made from recycled corrugated paper with a textured cardboard finish cats gravitate toward",
      "Includes a small packet of catnip to encourage initial interest",
      "Lightweight, flat-pack design ready to use straight out of the box"
    ],
    "whoItsFor": "Cat owners placing secondary scratchers in multiple rooms, new kitten parents, or senior cats who prefer low horizontal scratching."
  },
  {
    "id": "kh-ez-mount-window-bed",
    "slug": "kh-ez-mount-window-bed",
    "asin": "B00YGZACQ2",
    "name": "K&H Pet Products EZ Mount Window Bed",
    "brand": "K&H Pet Products",
    "category": "Living",
    "priceTier": "Mid-Range",
    "badge": "Top Pick",
    "image": "/images/prod-shelves.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B00YGZACQ2?tag=catastrophy02-20",
    "shortDescription": "The most trusted window-mounted cat hammock, engineered with heavy-duty suction cups, a rigid frame, and zero floor footprint for daily bird-watching.",
    "editorNote": "A sunny window functions as nature's television for indoor cats, and the K&H Pet Products EZ Mount Window Bed has earned its strong reputation by solving the biggest worry with window perches: suction reliability. K&H uses large, thick industrial suction cups paired with a rigid frame that distributes weight evenly against clean glass.",
    "bestFor": [
      "Sunbathers",
      "Bird Watchers",
      "Small Apartments",
      "Large Cats"
    ],
    "features": [
      "Industrial-strength suction cups rated to support heavy cats up to 50 pounds when properly mounted",
      "Open-top hammock design with curved bolster sides for secure sunbathing",
      "Removable, machine-washable fleece cover for simple fur cleanup",
      "Installs on clean smooth glass without tools, screws, or drilling"
    ],
    "whoItsFor": "Indoor cats obsessed with birds, squirrels, and afternoon sunbeams—especially in apartments where floor space is limited."
  },
  {
    "id": "bedsure-cat-cave-lounge-cube",
    "slug": "bedsure-cat-cave-lounge-cube",
    "asin": "B079844872",
    "name": "Bedsure Cat Cave & Dual-Level Lounge Cube",
    "brand": "Bedsure",
    "category": "Living",
    "priceTier": "Budget-Friendly",
    "badge": "Best Budget",
    "image": "/images/prod-lounger.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B079844872?tag=catastrophy02-20",
    "shortDescription": "A clever two-in-one foldable cat cube offering an enclosed hideaway below, a cushioned lookout pad on top, and a side scratching board.",
    "editorNote": "Cats change sleeping moods throughout the day: hidden and protected when guests arrive, perched out in the open when the house is quiet. The Bedsure Cat Cave Cube handles both preferences cleanly in a tidy footprint that fits beside a desk or end table.",
    "bestFor": [
      "Shy Cats",
      "Multi-Cat Homes",
      "Budget Setups",
      "Burrowers"
    ],
    "features": [
      "Two-level design combines a sheltered bottom den with an open top lounge cushion",
      "Lightweight MDF structural panels fold completely flat in seconds for travel or storage",
      "Reversible inner cushions—plush fleece for cooler months and breathable fabric for warmer days",
      "Side-mounted sisal scratching panel and hanging plush ball add light engagement"
    ],
    "whoItsFor": "Newly adopted cats, shy burrowers, and budget-conscious cat parents wanting both a private den and an elevated nap pad."
  },
  {
    "id": "best-friends-by-sheri-calming-donut-cuddler",
    "slug": "best-friends-by-sheri-calming-donut-cuddler",
    "asin": "B01MV0IX66",
    "name": "Best Friends by Sheri Original Calming Shag Donut Cuddler",
    "brand": "Best Friends by Sheri",
    "category": "Living",
    "priceTier": "Mid-Range",
    "image": "/images/hero-lounger.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B01MV0IX66?tag=catastrophy02-20",
    "shortDescription": "A deeply cushioned faux-shag donut bed with supportive wrap-around bolsters that cradles curled-up sleepers and keeps chilly senior cats cozy.",
    "editorNote": "Few cat beds generate as many 'my cat actually uses this' stories as the Best Friends by Sheri Original Calming Shag Donut Cuddler. Its appeal comes from matching two natural feline comforts: soft, fur-like texture for kneading and a 360-degree padded bolster that blocks drafts while supporting the chin.",
    "bestFor": [
      "Senior Cats",
      "Anxious Cats",
      "Curl-Up Sleepers",
      "Cold Climates"
    ],
    "features": [
      "23 x 23 inch Small size tailored comfortably for cats and small pets",
      "High wrap-around bolster rim provides head and neck support",
      "Soft vegan shag faux fur retains natural body warmth",
      "Water- and dirt-resistant bottom helps protect floors; entire bed is machine washable"
    ],
    "whoItsFor": "Cats that curl into tight croissants, seek out fleece throws, or benefit from soft, draft-blocking bolsters in cooler rooms."
  },
  {
    "id": "meowfia-premium-merino-wool-cat-cave",
    "slug": "meowfia-premium-merino-wool-cat-cave",
    "asin": "B078NJPCHZ",
    "name": "Meowfia Premium Merino Wool Felt Cat Cave",
    "brand": "Meowfia",
    "category": "Living",
    "priceTier": "Premium",
    "badge": "Best Premium",
    "image": "/images/prod-lounger.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B078NJPCHZ?tag=catastrophy02-20",
    "shortDescription": "A handcrafted 100% Merino wool cocoon that breathes naturally year-round, resists synthetic odors, and flattens into a padded wool mat whenever your cat prefers.",
    "editorNote": "Cats often show an uncanny preference for natural wool sweaters over synthetic pet beds, likely thanks to wool's subtle lanolin scent and warm, breathable grip. The Meowfia Premium Merino Wool Cat Cave taps directly into that preference with a thick, hand-felted dome.",
    "bestFor": [
      "Natural-Material Lovers",
      "Burrowers",
      "Shy Cats",
      "Design-Conscious Homes"
    ],
    "features": [
      "Hand-felted from 100% natural Merino wool with no synthetic fabrics or harsh dyes",
      "Naturally temperature-regulating—cozy in winter and breathable in milder seasons",
      "Flexible dome works upright as a private cave or pressed flat as a cushioned wool pad",
      "Large size accommodates medium to big adult cats comfortably"
    ],
    "whoItsFor": "Cat parents looking for a plastic-free, breathable hideaway cave that doubles as refined home decor."
  },
  {
    "id": "veken-stainless-steel-cat-water-fountain",
    "slug": "veken-stainless-steel-cat-water-fountain",
    "asin": "B0CK1MXC7J",
    "name": "Veken Stainless Steel Cat Water Fountain (95oz / 2.8L)",
    "brand": "Veken",
    "category": "Dining",
    "priceTier": "Mid-Range",
    "badge": "Top Pick",
    "image": "/images/prod-fountain.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B0CK1MXC7J?tag=catastrophy02-20",
    "shortDescription": "A hygienic 304 stainless steel fountain with a generous 95oz reservoir, whisper-quiet low-voltage pump, and easy disassembly for weekly scrubbing.",
    "editorNote": "Many indoor cats instinctively distrust stagnant bowls and drink noticeably more when water circulates cleanly. When comparing top-reviewed stainless steel fountains, the Veken 95oz model strikes the cleanest balance of hygienic materials, quiet operation, and straightforward maintenance.",
    "bestFor": [
      "Picky Drinkers",
      "Multi-Cat Homes",
      "Chin Acne Prevention",
      "Everyday Hydration"
    ],
    "features": [
      "Food-grade 304 stainless steel drinking tray and basin resist scratches and biofilm buildup",
      "Large 95oz (2.8L) capacity cuts down on constant refilling in multi-cat homes",
      "Multi-stage filtration with activated carbon filter and pre-filter pump sponge",
      "Dual flow modes: gentle flower-stream waterfall or calm bubbling top",
      "Visible front water-level window lets you check fill level at a glance"
    ],
    "whoItsFor": "Cat parents looking to encourage better daily hydration with a hygienic stainless steel fountain that is straightforward to keep clean."
  },
  {
    "id": "catit-flower-cat-water-fountain",
    "slug": "catit-flower-cat-water-fountain",
    "asin": "B0146QXOB0",
    "name": "Catit Flower Cat Water Fountain (3L)",
    "brand": "Catit",
    "category": "Dining",
    "priceTier": "Mid-Range",
    "image": "/images/prod-fountain.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B0146QXOB0?tag=catastrophy02-20",
    "shortDescription": "A compact, ergonomic 3-liter fountain with three distinct flow settings that wins over cats obsessed with drinking from bathroom taps.",
    "editorNote": "The Catit Flower Fountain has remained a fixture in cat households for years because its elevated drinking dome solves a subtle discomfort many cats experience: crouching low into a narrow dish. By raising the water streams to a comfortable standing height, it mimics the posture cats use at a bathroom faucet.",
    "bestFor": [
      "Faucet Drinkers",
      "Compact Spaces",
      "Multi-Flow Testing",
      "Indoor Cats"
    ],
    "features": [
      "Compact 3-liter (100 fl oz) reservoir built from BPA-free components",
      "Three adjustable flow settings: gentle bubbling top, calm streams, or multi-arc flower waterfall",
      "Elevated drinking height reduces neck strain while keeping whiskers clear",
      "Triple-action softening filter traps fur, debris, and tap water odors"
    ],
    "whoItsFor": "Owners of sink-obsessed cats who want a compact fountain with customizable stream heights and a large water reserve."
  },
  {
    "id": "necoichi-extra-wide-raised-ceramic-bowl",
    "slug": "necoichi-extra-wide-raised-ceramic-bowl",
    "asin": "B07Q43N7NH",
    "name": "Necoichi Extra Wide Raised Ceramic Cat Food Bowl",
    "brand": "Necoichi",
    "category": "Dining",
    "priceTier": "Budget-Friendly",
    "badge": "Best Budget",
    "image": "/images/prod-bowls.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B07Q43N7NH?tag=catastrophy02-20",
    "shortDescription": "A thoughtfully designed porcelain raised bowl with an extra-wide shallow dish and subtle inner lip that keeps whiskers comfortable and food off the floor.",
    "editorNote": "If your cat eats only from the dead center of a deep dish and leaves a ring of kibble around the edges, whisker discomfort is often the culprit. The Necoichi Extra Wide Raised Ceramic Bowl tackles both whisker stress and hunching posture in one clean piece of porcelain.",
    "bestFor": [
      "Senior Cats",
      "Whisker-Sensitive Cats",
      "Messy Eaters",
      "Wet & Dry Food"
    ],
    "features": [
      "Elevated pedestal brings food closer to a natural standing posture",
      "Extra-wide, shallow glazed porcelain dish prevents whisker brushing",
      "Curved inner spill-guard lip keeps kibble and wet food centered",
      "Dishwasher- and microwave-safe lead- and cadmium-free ceramic",
      "Removable non-slip silicone base ring prevents scooting across tile"
    ],
    "whoItsFor": "Senior cats, flat-faced breeds, and cats that paw food out of narrow bowls onto the floor before eating."
  },
  {
    "id": "doc-and-phoebes-indoor-hunting-feeder",
    "slug": "doc-and-phoebes-indoor-hunting-feeder",
    "asin": "B07HFKDJF8",
    "name": "Doc & Phoebe's Indoor Hunting Cat Feeder Kit",
    "brand": "Doc & Phoebe's",
    "category": "Dining",
    "priceTier": "Budget-Friendly",
    "image": "/images/article-dining.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B07HFKDJF8?tag=catastrophy02-20",
    "shortDescription": "A vet-invented set of three fabric-wrapped foraging mice that replaces passive bowl grazing with natural hide-and-hunt mealtime enrichment.",
    "editorNote": "Wild felines spend hours stalking and catching small meals rather than walking up to a brimming bowl twice a day. Created by a feline veterinarian, Doc & Phoebe's Indoor Hunting Feeder translates that instinct into a simple daily routine: scoop dry food into three plush-sleeved mice and hide them around your home.",
    "bestFor": [
      "Fast Eaters",
      "Bored Indoor Cats",
      "Scarf-and-Barf Prevention",
      "Apartment Living"
    ],
    "features": [
      "Includes three BPA-free mouse-shaped kibble dispensers, one trainer dispenser, and a portion scoop",
      "Soft tactile outer fabric skins mimic prey texture for batting and pouncing",
      "Dishwasher-safe internal plastic pods with washable fabric sleeves",
      "Designed to split daily dry rations into small hidden hunting sessions"
    ],
    "whoItsFor": "Owners of bored indoor cats or fast kibble eaters who want natural hunting enrichment built directly into daily meals."
  },
  {
    "id": "chomchom-roller-pet-hair-remover",
    "slug": "chomchom-roller-pet-hair-remover",
    "asin": "B00BAGTNAQ",
    "name": "ChomChom Roller Pet Hair Remover",
    "brand": "ChomChom",
    "category": "Wellness",
    "priceTier": "Mid-Range",
    "badge": "Top Pick",
    "image": "/images/prod-grooming.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B00BAGTNAQ?tag=catastrophy02-20",
    "shortDescription": "A brilliantly engineered reusable furniture hair roller that lifts embedded cat fur off sofas, cat trees, and duvets without ever buying sticky tape refills.",
    "editorNote": "Managing shedding starts with brushing your cat, but keeping fabric furniture guest-ready takes the right upholstery tool. Across tens of thousands of pet-owner reviews, the ChomChom Roller earns near-universal praise because it outperforms sticky tape rolls without costing a cent in refills.",
    "bestFor": [
      "Shedding Seasons",
      "Sofas & Bedding",
      "Multi-Cat Homes",
      "Eco-Minded Owners"
    ],
    "features": [
      "Reusable electrostatic nylon bristle roller with twin rubber squeegee strips",
      "Built-in rear fur chamber opens with one thumb button for quick emptying",
      "Zero sticky adhesive sheets, batteries, or power cords required",
      "Works effectively across couches, bedding, rugs, car seats, and plush cat condos"
    ],
    "whoItsFor": "Every cat household with fabric couches, upholstered chairs, comforters, or plush cat trees that turn furry overnight."
  },
  {
    "id": "furminator-cat-undercoat-deshedding-tool",
    "slug": "furminator-cat-undercoat-deshedding-tool",
    "asin": "B0040QS3PO",
    "name": "FURminator Undercoat deShedding Tool for Cats",
    "brand": "FURminator",
    "category": "Wellness",
    "priceTier": "Mid-Range",
    "badge": "Best Premium",
    "image": "/images/article-wellness.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B0040QS3PO?tag=catastrophy02-20",
    "shortDescription": "A precision stainless steel undercoat comb that gently lifts trapped loose fur before it ends up on your couch or turns into hairballs.",
    "editorNote": "Ordinary bristle brushes glide over the top of a cat's coat while leaving dense loose undercoat packed underneath. The FURminator Undercoat deShedding Tool solves that by slipping fine stainless steel teeth gently beneath the guard hairs to pull out dead fur cleanly.",
    "bestFor": [
      "Heavy Shedders",
      "Medium & Long Hair",
      "Hairball Reduction",
      "Seasonal Coat Blowouts"
    ],
    "features": [
      "Precision stainless steel deShedding edge reaches past the topcoat to lift loose undercoat",
      "Skin Guard glides smoothly over skin contours to help prevent digging at the edges",
      "One-click FURejector button releases collected fur directly into the trash",
      "Ergonomic non-slip grip with protective edge cover for drawer storage"
    ],
    "whoItsFor": "Owners of double-coated or heavy-shedding cats looking for a once-a-week 10-minute grooming session during spring and autumn coat blowouts."
  },
  {
    "id": "litter-genie-plus-disposal-system",
    "slug": "litter-genie-plus-disposal-system",
    "asin": "B007IRMTXE",
    "name": "Litter Genie Plus Cat Litter Disposal System",
    "brand": "Litter Genie",
    "category": "Wellness",
    "priceTier": "Budget-Friendly",
    "image": "/images/prod-litter.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B007IRMTXE?tag=catastrophy02-20",
    "shortDescription": "An odor-sealing bedside litter pail with a sliding air-lock handle that makes daily scooping effortless and keeps apartment rooms smelling fresh.",
    "editorNote": "Consistent daily scooping is the single best habit for keeping cats happy with their litter box, and the Litter Genie Plus removes the friction that makes people put it off. Rather than tying up grocery bags every evening, you drop clumps into the top chute and pull the sliding handle to seal them below.",
    "bestFor": [
      "Apartment Living",
      "Odor Control",
      "Daily Scooping",
      "Multi-Cat Homes"
    ],
    "features": [
      "Sliding air-lock clamp seals used litter clumps inside the lower compartment",
      "Seven-layer odor-barrier refill bags trap ammonia smells between trash days",
      "Compact narrow footprint tucks discreetly right beside the litter box",
      "Includes matching scoop, side scoop holder, and starter refill cartridge"
    ],
    "whoItsFor": "Apartment dwellers and busy cat owners who want a clean, zero-odor daily scooping workflow right next to the litter box."
  },
  {
    "id": "gorilla-grip-cat-litter-trapping-mat",
    "slug": "gorilla-grip-cat-litter-trapping-mat",
    "asin": "B073P53X46",
    "name": "Gorilla Grip Cat Litter Trapping Mat",
    "brand": "Gorilla Grip",
    "category": "Wellness",
    "priceTier": "Budget-Friendly",
    "badge": "Best Budget",
    "image": "/images/prod-litter.jpg",
    "amazonUrl": "https://www.amazon.com/dp/B073P53X46?tag=catastrophy02-20",
    "shortDescription": "A heavy-duty, paw-friendly mesh litter mat with deep trapping grooves and a waterproof non-slip backing that keeps scattered granules off bare floors.",
    "editorNote": "Half the battle with litter tracking is choosing a mat your cat will actually step on. Stiff plastic grates feel uncomfortable on paw pads, causing cats to leap straight over them and scatter litter even farther. The Gorilla Grip Cat Litter Trapping Mat avoids that trap with a cushioned, springy mesh weave.",
    "bestFor": [
      "Tracking Control",
      "Hardwood & Tile Floors",
      "Sensitive Paws",
      "Multi-Cat Homes"
    ],
    "features": [
      "Deep textured mesh weave gently dislodges litter granules from cat paws on exit",
      "Waterproof, slip-resistant backing stays flat and protects hardwood floors",
      "Soft, flexible PVC-free feel is comfortable for sensitive paws so cats do not jump over it",
      "Available in multiple generous sizes to span wide litter box entries"
    ],
    "whoItsFor": "Anyone tired of stepping on stray litter grains around the house—especially in homes with hardwood, laminate, or tile flooring."
  }
];

export function getProductById(id: string): AffiliateProduct | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getProductsByIds(ids: string[]): AffiliateProduct[] {
  return ids
    .map((id) => getProductById(id))
    .filter((p): p is AffiliateProduct => Boolean(p));
}
