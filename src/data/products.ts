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
