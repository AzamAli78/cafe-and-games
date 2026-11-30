/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  FILE 2 OF 2 THAT YOU EDIT WHEN RE-BRANDING FOR A NEW CAFE.
 *  The other one is src/config/cafe.config.ts
 *
 *  Order of categories here = order of the chips and the sections on screen.
 *  Nothing else in the app needs to know what is on the menu.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type MenuBadge = 'Bestseller' | "Chef's pick" | 'New'

export type MenuItem = {
  name: string
  /** Plain number. Rendered with the currency symbol from cafe.config.ts. */
  price: number
  description?: string
  /** true -> green FSSAI-style dot, false -> red dot. */
  veg: boolean
  badge?: MenuBadge
  /** Leave out or set true for available. false greys the row and shows "Sold out today". */
  available?: boolean
  /** Optional thumbnail, path inside /public (e.g. '/menu/latte.jpg'). 1:1 crops look best. */
  image?: string
  /**
   * Lifts the dish out of the ruled list into a large arch-framed card.
   * Use it for one or two dishes a section at most — the whole point is
   * that the eye lands somewhere, and three stars means no stars.
   */
  signature?: boolean
}

export type MenuCategory = {
  /** Shown on the chip and the section heading. */
  name: string
  /** Stable id used for scroll-spy anchors. Lowercase, no spaces. */
  id: string
  items: MenuItem[]
}

export const menu: MenuCategory[] = [
  {
    name: 'Coffee',
    id: 'coffee',
    items: [
      {
        name: 'Espresso',
        price: 90,
        description: 'Single shot, house blend from Chikmagalur.',
        veg: true,
      },
      {
        name: 'Cappuccino',
        signature: true,
        price: 150,
        description: 'Double shot under a thick cocoa-dusted cap.',
        veg: true,
        badge: 'Bestseller',
        image: '/menu/cappuccino.svg',
      },
      {
        name: 'Cafe Latte',
        price: 160,
        description: 'Long and milky, easy on the bitterness.',
        veg: true,
      },
      {
        name: 'Flat White',
        price: 170,
        description: 'Ristretto base, velvet microfoam.',
        veg: true,
        badge: "Chef's pick",
      },
      {
        name: 'Americano',
        price: 120,
        description: 'Two shots, hot water, no milk.',
        veg: true,
      },
      {
        name: 'South Indian Filter Coffee',
        price: 80,
        description: 'Brass tumbler, chicory blend, properly frothed.',
        veg: true,
      },
    ],
  },
  {
    name: 'Cold Coffee & Shakes',
    id: 'cold',
    items: [
      {
        name: 'Classic Cold Coffee',
        price: 180,
        description: 'Blended thick with vanilla ice cream.',
        veg: true,
        badge: 'Bestseller',
      },
      {
        name: 'Cold Brew',
        price: 190,
        description: 'Steeped 16 hours, served over a big cube.',
        veg: true,
      },
      {
        name: 'Hazelnut Frappe',
        price: 210,
        description: 'Whipped cream and roasted hazelnut syrup.',
        veg: true,
      },
      {
        name: 'Biscuit Crumble Shake',
        price: 220,
        description: 'Cream biscuits blended into cold milk.',
        veg: true,
        badge: 'New',
      },
      {
        name: 'Mango Lassi',
        price: 150,
        description: 'Thick curd, alphonso pulp, cardamom.',
        veg: true,
        available: false,
      },
    ],
  },
  {
    name: 'Chai & Tea',
    id: 'chai',
    items: [
      {
        name: 'Kadak Masala Chai',
        price: 60,
        description: 'Boiled with ginger, clove and black pepper.',
        veg: true,
        badge: 'Bestseller',
      },
      {
        name: 'Kesar Elaichi Chai',
        price: 90,
        description: 'Saffron and green cardamom, slow simmered.',
        veg: true,
      },
      {
        name: 'Green Tea',
        price: 70,
        description: 'Whole leaf, with lemon on the side.',
        veg: true,
      },
      {
        name: 'Lemon Iced Tea',
        price: 100,
        description: 'Fresh brewed, lightly sweet, lots of ice.',
        veg: true,
      },
    ],
  },
  {
    name: 'Snacks',
    id: 'snacks',
    items: [
      {
        name: 'Masala Fries',
        price: 130,
        description: 'Tossed in our own chaat masala.',
        veg: true,
      },
      {
        name: 'Peri Peri Cheese Fries',
        price: 170,
        description: 'Molten cheese, peri peri dust, jalapeno.',
        veg: true,
        badge: 'Bestseller',
      },
      {
        name: 'Chilli Cheese Toast',
        price: 160,
        description: 'Griddled sourdough, green chilli, cheddar.',
        veg: true,
      },
      {
        name: 'Paneer Tikka Platter',
        price: 240,
        description: 'Clay-oven paneer with pudina chutney.',
        veg: true,
        badge: "Chef's pick",
      },
      {
        name: 'Chicken Seekh Kebab',
        price: 290,
        description: 'Four pieces, charred, with onion rings.',
        veg: false,
      },
    ],
  },
  {
    name: 'Sandwiches & Wraps',
    id: 'sandwiches',
    items: [
      {
        name: 'Grilled Veg & Cheese Sandwich',
        price: 160,
        description: 'Three layers, served with fries.',
        veg: true,
      },
      {
        name: 'Paneer Tikka Wrap',
        price: 190,
        description: 'Whole wheat roti, mint mayo, pickled onion.',
        veg: true,
        badge: 'Bestseller',
      },
      {
        name: 'Club Sandwich',
        price: 200,
        description: 'Triple decker with cheese, tomato and coleslaw.',
        veg: true,
      },
      {
        name: 'Chicken Tikka Wrap',
        price: 230,
        description: 'Boneless tikka, chipotle mayo, crunchy slaw.',
        veg: false,
      },
    ],
  },
  {
    name: 'Pasta & Pizza',
    id: 'pasta',
    items: [
      {
        name: 'Penne Alfredo',
        price: 250,
        description: 'White sauce, parmesan, cracked pepper.',
        veg: true,
      },
      {
        name: 'Spaghetti Arrabbiata',
        price: 230,
        description: 'Garlic, chilli flakes, slow-cooked tomato.',
        veg: true,
      },
      {
        name: 'Margherita Pizza (9 inch)',
        price: 240,
        description: 'Hand-stretched base, basil, mozzarella.',
        veg: true,
      },
      {
        name: 'Farmhouse Pizza (9 inch)',
        price: 300,
        description: 'Capsicum, corn, olive, onion, mushroom.',
        veg: true,
        badge: 'Bestseller',
      },
    ],
  },
  {
    name: 'Desserts',
    id: 'desserts',
    items: [
      {
        name: 'Hot Chocolate Brownie',
        signature: true,
        price: 190,
        description: 'Warm brownie, vanilla scoop, chocolate sauce.',
        veg: true,
        badge: 'Bestseller',
        image: '/menu/brownie.svg',
      },
      {
        name: 'Baked Cheesecake',
        price: 230,
        description: 'New York style with a blueberry swirl.',
        veg: true,
      },
      {
        name: 'Choco Lava Cake',
        price: 200,
        description: 'Molten centre. Give it four minutes.',
        veg: true,
      },
      {
        name: 'Tiramisu Jar',
        price: 250,
        description: 'Espresso-soaked sponge, mascarpone cream.',
        veg: true,
        badge: 'New',
        available: false,
      },
    ],
  },
  {
    name: 'Rajasthani Specials',
    id: 'rajasthani',
    items: [
      {
        name: 'Pyaaz Kachori',
        price: 70,
        description: 'Two pieces, spiced onion filling, tamarind chutney.',
        veg: true,
        badge: 'Bestseller',
      },
      {
        name: 'Mirchi Vada',
        price: 60,
        description: 'Stuffed green chilli in besan batter.',
        veg: true,
      },
      {
        name: 'Dal Baati Churma',
        signature: true,
        price: 300,
        description: 'Three baatis, panchmel dal, ghee-soaked churma.',
        veg: true,
        badge: "Chef's pick",
      },
      {
        name: 'Gatte ki Sabzi with Roti',
        price: 260,
        description: 'Besan dumplings in a curd gravy.',
        veg: true,
      },
      {
        name: 'Ghewar',
        price: 120,
        description: 'Seasonal. Honeycomb disc with rabdi on top.',
        veg: true,
      },
      {
        name: 'Mawa Kachori',
        price: 110,
        description: 'Sweet khoya filling, sugar syrup glaze.',
        veg: true,
      },
    ],
  },
]
