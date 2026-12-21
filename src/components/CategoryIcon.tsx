import React from 'react';
import {
  Activity,
  AlarmClock,
  Award,
  CarTaxiFront,
  ChartLine,
  Disc3,
  Droplets,
  Mail,
  Package,
  Ambulance,
  Anchor,
  Apple,
  Armchair,
  ArrowLeftRight,
  Baby,
  Backpack,
  Bandage,
  Banknote,
  BedDouble,
  Beer,
  Bell,
  Bike,
  Bone,
  BookOpen,
  Brain,
  Briefcase,
  Building2,
  Bus,
  CakeSlice,
  Calculator,
  Candy,
  Car,
  Carrot,
  Cat,
  ChartPie,
  ChefHat,
  Cherry,
  Clapperboard,
  Clock,
  Cloud,
  Coffee,
  Coins,
  Compass,
  Cookie,
  CreditCard,
  Croissant,
  CupSoda,
  Dices,
  Dog,
  Donut,
  Drumstick,
  Dumbbell,
  Egg,
  Eye,
  FileText,
  Film,
  Fish,
  Flag,
  Flame,
  Flower2,
  Footprints,
  Fuel,
  Gamepad2,
  Gauge,
  Gem,
  Gift,
  Glasses,
  Globe,
  GraduationCap,
  Grape,
  Guitar,
  Hammer,
  HandCoins,
  Headphones,
  Heart,
  HeartHandshake,
  HeartPulse,
  Home,
  IceCreamCone,
  KeyRound,
  Lamp,
  Landmark,
  Languages,
  Laptop,
  Library,
  Lightbulb,
  Lock,
  Luggage,
  MapPin,
  Martini,
  Medal,
  MessageCircle,
  Mic,
  Milk,
  Moon,
  MoreHorizontal,
  Mountain,
  Music,
  Palette,
  PartyPopper,
  Pencil,
  PersonStanding,
  PiggyBank,
  Pill,
  Pizza,
  Plane,
  PlusCircle,
  Presentation,
  Puzzle,
  Receipt,
  Recycle,
  Route,
  Ruler,
  Salad,
  Sandwich,
  Scale,
  School,
  ScrollText,
  Settings,
  Shield,
  Ship,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Snowflake,
  Sofa,
  Soup,
  Sparkles,
  Star,
  Stethoscope,
  Store,
  Sun,
  Syringe,
  Tag,
  Tent,
  Thermometer,
  Ticket,
  TrainFront,
  TrendingUp,
  Trophy,
  Truck,
  Tv,
  Umbrella,
  Users,
  Utensils,
  UtensilsCrossed,
  Wallet,
  Watch,
  Wifi,
  Wine,
  Wrench,
  Zap,
} from 'lucide-react';
import { AnimatedIcon } from './iconsroom/AnimatedIcon';
import { parseAnimatedValue } from './iconsroom/registry';
import { pictorialIconUrl, resolvePictorialIcon } from '../utils/categoryPictures';
import { PictorialImg } from './PictorialImg';

// [v7.6.28] Category icons, grouped so the picker can show headings.
// AVAILABLE_CATEGORY_ICONS is derived from the groups (single source
// of truth): every listed name appears in exactly one group. The
// original 36 names are all kept, in their groups, so categories
// saved earlier keep rendering. Names must be real lucide-react
// exports (verified in iconSet7628.test.ts against the installed
// package); each one has an import above and a switch case below.

// [Motion Phase B] Lucide glyphs render on a 24px grid,
// strokeWidth 1.8, round caps (lucide defaults).
// [v7.7.23] The v7.6.94 three-family rendering is restored:
// `anim:<key>` renders the animated icon, `pic:<key>` (or a
// default category still on its seeded icon) renders the
// pictorial, and everything else resolves to a Lucide glyph via
// resolveLucideCategoryIcon below. A user's own Lucide choice on
// a default category is never masked by the pictorial default
// (see resolvePictorialIcon). Unknown keys fall back to Tag.
export const LEGACY_CATEGORY_ICON_MAP: Record<string, string> = {
  'airplane': 'Plane',
  'alarm-clock': 'AlarmClock',
  'balloons': 'PartyPopper',
  'bolt': 'Zap',
  'browser-window': 'Globe',
  'building': 'Building2',
  'calculator': 'Calculator',
  'capsule': 'Pill',
  'car-wash': 'Car',
  'cash-register': 'Banknote',
  'cd-disc': 'Disc3',
  'certificate': 'Award',
  'coffee-cup': 'Coffee',
  'coins': 'Coins',
  'computer': 'Laptop',
  'delivery-truck': 'Truck',
  'dollar-bills': 'Banknote',
  'dress': 'Shirt',
  'electricity-bill': 'Zap',
  'fish': 'Fish',
  'fried-egg': 'Egg',
  'gift-boxes': 'Gift',
  'globe': 'Globe',
  'graduation-cap': 'GraduationCap',
  'heart-gift': 'Heart',
  'line-chart': 'ChartLine',
  'music-note': 'Music',
  'oil-lamp': 'Flame',
  'oil-vinegar': 'Droplets',
  'petrol-pump': 'Fuel',
  'piggy-bank': 'PiggyBank',
  'pizza': 'Pizza',
  'presentation-board': 'Presentation',
  'receipt': 'Receipt',
  'red-envelope': 'Mail',
  'rice-bowl': 'Utensils',
  'sailboat': 'Ship',
  'smartphone': 'Smartphone',
  'soap-dispenser': 'Sparkles',
  'soccer-ball': 'Dumbbell',
  'soup-bowl': 'Soup',
  'stethoscope': 'Stethoscope',
  'suitcase': 'Luggage',
  'taxi': 'CarTaxiFront',
  'ticket': 'Ticket',
  'tin-can': 'Package',
  'tram': 'TrainFront',
  'trophy': 'Trophy',
  'water-bill': 'Droplets',
  'wrench': 'Wrench',
  'salary': 'Briefcase',
  'business': 'Store',
  'freelance': 'Laptop',
  'bonus': 'Gift',
  'investment': 'TrendingUp',
  'income-other': 'PlusCircle',
  'transfer': 'ArrowLeftRight',
  'reconcile': 'Scale',
  'food': 'Utensils',
  'transport': 'Bus',
  'vehicle': 'Car',
  'utilities': 'Home',
  'shopping': 'ShoppingCart',
  'health': 'HeartPulse',
  'charity': 'HeartHandshake',
  'entertainment': 'Film',
  'expense-other': 'MoreHorizontal',
  'sofa': 'Sofa',
  'bed': 'BedDouble',
  'cafe-table': 'Coffee',
  'wardrobe': 'Shirt',
  'desk': 'Armchair',
  'bookshelf': 'Library',
  'plant': 'Flower2',
  'curtains': 'Home',
  'rug': 'Home',
  'floor-lamp': 'Lamp',
  'pendant-lights': 'Lightbulb',
  'ceiling-lamp': 'Lightbulb',
  'wall-clock': 'Clock',
  'dresser': 'Armchair',
  'armchair': 'Armchair',
  'rocking-chair': 'Armchair',
  'pool-table': 'Gamepad2',
  'bathtub': 'Droplets',
  'toilet': 'Home',
  'sink': 'Droplets',
  'washing-machine': 'Recycle',
  'fridge': 'Snowflake',
  'microwave': 'ChefHat',
  'vacuum': 'Sparkles',
  'aircon': 'Snowflake',
  'fan': 'Snowflake',
  'water-dispenser': 'Droplets',
  'water-heater': 'Thermometer',
  'stove-heater': 'Flame',
  'coffee-machine': 'Coffee',
  'sewing-machine': 'Shirt',
  'tv': 'Tv',
  'speaker': 'Music',
  'camera': 'Eye',
  'printer': 'FileText',
  'hair-dryer': 'Sparkles',
  'cctv': 'Eye',
  'trash-bin': 'Recycle',
  'power-strip': 'Zap',
  'dustpan': 'Sparkles',
  'mop-bucket': 'Droplets',
  'scale': 'Scale',
  'iron': 'Shirt',
  'hammer': 'Hammer',
  'saw': 'Hammer',
  'screwdriver': 'Wrench',
  'drill': 'Hammer',
  'pliers': 'Wrench',
  'tape-measure': 'Ruler',
  'paintbrush': 'Palette',
  'axe': 'Hammer',
  'clamp': 'Wrench',
  'trowel': 'Hammer',
  'screw': 'Settings',
  'tape-roll': 'Package',
  'paint-scraper': 'Palette',
  'caliper': 'Ruler',
  'plumb-bob': 'Ruler',
  'saw-blade': 'Settings',
  'pitchfork': 'Hammer',
  'tools-crossed': 'Wrench',
  'noodle-bowl': 'Soup',
  'bread-loaf': 'Croissant',
  'eggs': 'Egg',
  'chicken-leg': 'Drumstick',
  'steak': 'Drumstick',
  'roast-chicken': 'Drumstick',
  'pumpkin': 'Salad',
  'corn': 'Carrot',
  'cabbage': 'Salad',
  'broccoli': 'Salad',
  'onion': 'Carrot',
  'mushroom': 'Salad',
  'eggplant': 'Carrot',
  'beetroot': 'Carrot',
  'peas': 'Salad',
  'chili': 'Flame',
  'cherries': 'Cherry',
  'apple': 'Apple',
  'orange': 'Apple',
  'banana': 'Apple',
  'watermelon': 'Apple',
  'croissant': 'Croissant',
  'donut': 'Donut',
  'bread-roll': 'Croissant',
  'noodles-packet': 'Soup',
  'spaghetti': 'Utensils',
  'hotpot': 'Soup',
  'dumplings': 'Utensils',
  'burger': 'Sandwich',
  'sandwich': 'Sandwich',
  'hot-dog': 'Sandwich',
  'taco': 'Sandwich',
  'fries': 'Utensils',
  'cake-slice': 'CakeSlice',
  'muffin': 'CakeSlice',
  'cheese': 'Pizza',
  'candy': 'Candy',
  'cookie-jar': 'Cookie',
  'jam': 'Candy',
  'ketchup': 'CupSoda',
  'fish-sauce': 'Droplets',
  'juice': 'CupSoda',
  'milk-bottle': 'Milk',
  'water-bottle': 'Droplets',
  'soft-drink': 'CupSoda',
  'frappuccino': 'Coffee',
  'rice-cake': 'CakeSlice',
  'snack-packet': 'Cookie',
  'sundae': 'IceCreamCone',
  'sliced-bread': 'Croissant',
  'kettle': 'Coffee',
  'chef-hat': 'ChefHat',
  'cooking-pot': 'Soup',
  'frying-pan': 'ChefHat',
  'knives': 'UtensilsCrossed',
  'bowls': 'Soup',
  'plate-set': 'Utensils',
  'oven': 'Flame',
  'blender': 'CupSoda',
  'toaster': 'Croissant',
  'bbq-grill': 'Flame',
  'mortar-pestle': 'ChefHat',
  'raw-meat': 'Drumstick',
  'cookbook': 'BookOpen',
  'hand-mixer': 'ChefHat',
  'grill-pan': 'Flame',
  'kitchen-scale': 'Scale',
  'grater': 'ChefHat',
  'oven-mitt': 'Flame',
  'salt-pepper': 'Utensils',
  'rice-cooker': 'Soup',
  'fork-spoon': 'UtensilsCrossed',
  'tissue-box': 'Package',
  'eye-drops': 'Eye',
  'diaper': 'Baby',
  'baby-bottle': 'Baby',
  'toilet-paper': 'Package',
  'toothbrush': 'Sparkles',
  'toothpaste': 'Sparkles',
  'towel': 'Shirt',
  'detergent': 'Sparkles',
  'razor-blade': 'Sparkles',
  'tea-mug': 'Coffee',
  'hairband': 'Sparkles',
  'cleaning-bucket': 'Droplets',
  'balm-jar': 'Sparkles',
  'photo-stamp': 'Eye',
  'scissors': 'Sparkles',
  'first-aid-kit': 'Bandage',
  'tape-dispenser': 'Package',
  'internet-bill': 'Wifi',
  'phone-bill': 'Smartphone',
  'watch': 'Watch',
  'paint-roller': 'Palette',
  'cigarettes': 'Flame',
  'soap-bar': 'Sparkles',
  'perfume': 'Sparkles',
  'shoe': 'Footprints',
  'suit': 'Shirt',
  'first-aid-bottle': 'Pill',
  'ear-swab': 'Sparkles',
  'skincare-set': 'Sparkles',
  'deodorant': 'Sparkles',
  'face-wash': 'Sparkles',
  'makeup-palette': 'Palette',
  'cream-jar': 'Sparkles',
  'lips': 'Heart',
  'lipstick': 'Sparkles',
  'nail-polish': 'Sparkles',
  'face-mask': 'Sparkles',
  'mirror': 'Eye',
  'necklace': 'Gem',
  'high-heel': 'Footprints',
  'eye-mascara': 'Eye',
  'tooth-pouch': 'Sparkles',
  'face-mask-tube': 'Sparkles',
  'hand-nail': 'Sparkles',
  'waxing-strips': 'Sparkles',
  'serum': 'Droplets',
  'haircut': 'Sparkles',
  'mouthwash': 'Droplets',
  'sanitary-pad': 'Package',
  'cat': 'Cat',
  'dog': 'Dog',
  'pet-bowl': 'Bone',
  'pet-food-bag': 'Package',
  'bone': 'Bone',
  'collar': 'Dog',
  'dog-house': 'Home',
  'litter-box': 'Cat',
  'aquarium': 'Fish',
  'yarn-ball': 'Cat',
  'pet-shampoo': 'Droplets',
  'lint-roller': 'Shirt',
  'kibble': 'Bone',
  'nail-clippers': 'Dog',
  'milk': 'Milk',
  'pet-food-can': 'Package',
  'scratching-post': 'Cat',
  'pet-carrier': 'Dog',
  'pet-comb': 'Dog',
  'thermometer': 'Thermometer',
  'syringe': 'Syringe',
  'bandage': 'Bandage',
  'tooth': 'Stethoscope',
  'ambulance': 'Ambulance',
  'hospital-bed': 'BedDouble',
  'kidneys': 'HeartPulse',
  'iv-drip': 'Droplets',
  'pipette': 'Droplets',
  'lungs': 'Activity',
  'wheelchair': 'PersonStanding',
  'eye-chart': 'Eye',
  'clipboard': 'FileText',
  'crutches': 'Bandage',
  'cane': 'PersonStanding',
  'love-letter': 'Mail',
  'wedding-rings': 'Gem',
  'rose': 'Flower2',
  'chocolate': 'Candy',
  'candle': 'Flame',
  'wine-glass': 'Wine',
  'broken-heart': 'Heart',
  'cupcake': 'CakeSlice',
  'love-chat': 'MessageCircle',
  'valentine-calendar': 'Heart',
  'couple-shirts': 'Shirt',
  'wedding-bell': 'Bell',
  'church': 'Landmark',
  'wedding-cake': 'CakeSlice',
  'roses-bouquet': 'Flower2',
  'ring-box': 'Gem',
  'photo-frame': 'Eye',
  'champagne': 'Wine',
  'wedding-car': 'Car',
  'bicycle': 'Bike',
  'scooter': 'Bike',
  'beach': 'Umbrella',
  'lifebuoy': 'Anchor',
  'island': 'Mountain',
  'music-player': 'Headphones',
  'bikini': 'Sun',
  'sun': 'Sun',
  'flip-flops': 'Footprints',
  'kite': 'Flag',
  'butterfly': 'Flower2',
  'camper': 'Tent',
  'starfish': 'Star',
  'sunscreen': 'Sun',
  'sunglasses': 'Glasses',
  'windsurf': 'Ship',
  'sandcastle': 'Tent',
  'golf': 'Trophy',
  'popsicle': 'IceCreamCone',
  'compass': 'Compass',
  'ice-cream': 'IceCreamCone',
  'snorkel': 'Fish',
  'anchor': 'Anchor',
  'beach-ball': 'PartyPopper',
  'dolphin': 'Fish',
  'deck-chair': 'Armchair',
  'beach-umbrella': 'Umbrella',
  'dragon-dance': 'PartyPopper',
  'cable-car': 'Mountain',
  'parking-meter': 'Car',
  'tow-truck': 'Truck',
  'forklift': 'Truck',
  'train': 'TrainFront',
  'tuk-tuk': 'CarTaxiFront',
  'police-car': 'Car',
  'helicopter': 'Plane',
  'hot-air-balloon': 'Plane',
  'submarine': 'Ship',
  'cargo-ship': 'Ship',
  'ufo': 'Sparkles',
  'motorcycle': 'Bike',
  'fuel-can': 'Fuel',
  'helmet': 'Shield',
  'credit-card': 'CreditCard',
  'money-sack': 'HandCoins',
  'gold-bars': 'Coins',
  'hand-cash': 'HandCoins',
  'gold-ingot': 'Coins',
  'microphone': 'Mic',
  'disco-ball': 'Sparkles',
  'party-hat': 'PartyPopper',
  'fireworks': 'Sparkles',
  'party-blower': 'PartyPopper',
  'masquerade-mask': 'Eye',
  'bunting': 'Flag',
  'vinyl-record': 'Disc3',
  'beer-mug': 'Beer',
  'foam-finger': 'Trophy',
  'soccer-goal': 'Trophy',
  'viking-helmet': 'Shield',
  'drum': 'Music',
  'referee-cards': 'Ticket',
  'jersey': 'Shirt',
  'cleats': 'Footprints',
  'megaphone': 'Mic',
  'stopwatch': 'Clock',
  'soccer-field': 'Trophy',
  'air-horn': 'Mic',
  'radio': 'Music',
  'cocktail': 'Martini',
  'beer-bottle': 'Beer',
  'cola-bottle': 'CupSoda',
  'christmas-tree': 'Gift',
  'santa': 'Gift',
  'snowman': 'Snowflake',
  'candy-cane': 'Candy',
  'gingerbread': 'Cookie',
  'stocking': 'Gift',
  'bells': 'Bell',
  'wreath': 'Flower2',
  'sleigh': 'Gift',
  'snowflake': 'Snowflake',
  'santa-belt': 'Gift',
  'snow-globe': 'Snowflake',
  'christmas-calendar': 'Clock',
  'lollipop': 'Candy',
  'christmas-card': 'Mail',
  'bauble': 'Sparkles',
  'reindeer': 'Gift',
  'santa-hat': 'Gift',
  'fireplace': 'Flame',
  'star': 'Star',
  'mittens': 'Snowflake',
  'skis': 'Mountain',
  'ice-skate': 'Snowflake',
  'snowy-mountains': 'Mountain',
  'sweater': 'Shirt',
  'winter-hat': 'Snowflake',
  'ski-goggles': 'Glasses',
  'radiator': 'Flame',
  'thermometers': 'Thermometer',
  'earmuffs': 'Headphones',
  'winter-boot': 'Footprints',
  'gloves': 'Snowflake',
  'scarf': 'Shirt',
  'skull': 'Moon',
  'eyeball': 'Eye',
  'witch-hat': 'Moon',
  'cauldron': 'Flame',
  'ghost': 'Moon',
  'tombstone': 'Moon',
  'broom': 'Sparkles',
  'mummy': 'Moon',
  'jack-o-lantern': 'Flame',
  'black-cat': 'Cat',
  'potion-flask': 'Droplets',
  'bats': 'Moon',
  'moose': 'Mountain',
  'roast-turkey': 'Drumstick',
  'holly': 'Flower2',
  'firecracker': 'Sparkles',
  'lantern': 'Lamp',
  'cherry-blossom': 'Flower2',
  'spinning-top': 'Gamepad2',
  'magnifier': 'Eye',
  'school-bag': 'Backpack',
  'book': 'BookOpen',
  'pencil': 'Pencil',
  'pen': 'Pencil',
  'notebook': 'BookOpen',
  'ink-pen': 'Pencil',
  'telescope': 'Eye',
  'microscope': 'Eye',
  'chemistry-flask': 'Droplets',
  'set-square': 'Ruler',
  'eraser': 'Pencil',
  'books-stack': 'Library',
  'palette': 'Palette',
  'penknife': 'Pencil',
  'windmill': 'Home',
  'keyboard': 'Laptop',
  'stapler': 'FileText',
  'glasses': 'Glasses',
  'pencil-ruler': 'Ruler',
  'envelope': 'Mail',
  'old-phone': 'Smartphone',
  'price-tags': 'Tag',
  'calendar': 'Clock',
  'server-rack': 'Laptop',
  'floppy-disk': 'Laptop',
  'rabbit': 'Cat',
  'ox': 'Dog',
  'tiger': 'Cat',
  'mouse': 'Cat',
  'snake': 'Dog',
  'horse': 'Dog',
  'goat': 'Dog',
  'monkey': 'Dog',
  'chick': 'Egg',
  'pig': 'PiggyBank',
};

export function resolveLucideCategoryIcon(
  value: string | null | undefined,
  categoryId?: string | null,
): string {
  const raw = (value || '').trim();
  if (raw.startsWith('pic:')) {
    return LEGACY_CATEGORY_ICON_MAP[raw.slice(4)] || 'Tag';
  }
  if (raw.startsWith('anim:')) return 'Sparkles';
  if (raw && /^[A-Z][A-Za-z0-9]*$/.test(raw)) return raw;
  // No usable stored value (empty / emoji / unknown): default
  // categories keep their identity via the pictorial key map.
  const pictorialKey = resolvePictorialIcon({ categoryId, iconName: raw || null });
  if (pictorialKey) return LEGACY_CATEGORY_ICON_MAP[pictorialKey] || 'Tag';
  return 'Tag';
}

export interface CategoryIconGroup {
  key: string;
  labelMy: string;
  labelEn: string;
  labelTh?: string;
  labelZh?: string;
  icons: string[];
}

export const CATEGORY_ICON_GROUPS: CategoryIconGroup[] = [
  {
    key: 'food',
    labelMy: 'အစားအသောက်',
    labelEn: 'Food & Drink', labelTh: 'อาหารและเครื่องดื่ม', labelZh: '餐饮',
    icons: [
      'Utensils',
      'Coffee',
      'Pizza',
      'Croissant',
      'CakeSlice',
      'IceCreamCone',
      'Beer',
      'Wine',
      'Milk',
      'Egg',
      'Fish',
      'Apple',
      'Carrot',
      'Salad',
      'Soup',
      'Sandwich',
      'Candy',
      'Cookie',
      'CupSoda',
      'Martini',
      'ChefHat',
      'UtensilsCrossed',
      'Drumstick',
      'Cherry',
      'Grape',
      'Donut',
    ],
  },
  {
    key: 'shopping-home',
    labelMy: 'ဈေးဝယ် / အိမ်',
    labelEn: 'Shopping & Home', labelTh: 'ช้อปปิ้ง / บ้าน', labelZh: '购物与家居',
    icons: [
      'ShoppingBag',
      'ShoppingCart',
      'Store',
      'Home',
      'Baby',
      'Shirt',
      'Armchair',
      'Sofa',
      'Lamp',
      'BedDouble',
      'Glasses',
      'Watch',
      'Gem',
      'Dog',
      'Cat',
      'Flower2',
      'Hammer',
      'Lightbulb',
      'KeyRound',
      'Backpack',
    ],
  },
  {
    key: 'vehicle-travel',
    labelMy: 'ယာဉ် / ခရီး',
    labelEn: 'Vehicle & Travel', labelTh: 'ยานพาหนะ / การเดินทาง', labelZh: '车辆与旅行',
    icons: [
      'Car',
      'Bus',
      'Fuel',
      'Wrench',
      'Plane',
      'Bike',
      'TrainFront',
      'Ship',
      'Anchor',
      'MapPin',
      'Compass',
      'Gauge',
      'Truck',
      'Route',
      'Tent',
      'Mountain',
      'Luggage',
    ],
  },
  {
    key: 'health',
    labelMy: 'ကျန်းမာရေး',
    labelEn: 'Health', labelTh: 'สุขภาพ', labelZh: '健康',
    icons: [
      'HeartPulse',
      'HeartHandshake',
      'Dumbbell',
      'Stethoscope',
      'Pill',
      'Syringe',
      'Thermometer',
      'Activity',
      'Brain',
      'Eye',
      'Bandage',
      'Ambulance',
      'PersonStanding',
      'Scale',
      'Footprints',
      'Bone',
    ],
  },
  {
    key: 'money-work',
    labelMy: 'ငွေ / အလုပ်',
    labelEn: 'Money & Work', labelTh: 'เงิน / งาน', labelZh: '金钱与工作',
    icons: [
      'Briefcase',
      'Laptop',
      'TrendingUp',
      'Coins',
      'Landmark',
      'Banknote',
      'CreditCard',
      'Smartphone',
      'Zap',
      'Wifi',
      'Calculator',
      'Wallet',
      'PiggyBank',
      'HandCoins',
      'Receipt',
      'ChartPie',
      'Building2',
      'Clock',
      'FileText',
      'Presentation',
    ],
  },
  {
    key: 'entertainment',
    labelMy: 'ဖျော်ဖြေရေး / အားကစား',
    labelEn: 'Entertainment & Sport', labelTh: 'บันเทิง / กีฬา', labelZh: '娱乐与运动',
    icons: [
      'Film',
      'Music',
      'Tv',
      'Gift',
      'Sparkles',
      'Guitar',
      'Headphones',
      'Gamepad2',
      'Trophy',
      'Medal',
      'Dices',
      'Clapperboard',
      'Palette',
      'Puzzle',
      'PartyPopper',
      'Mic',
      'Ticket',
    ],
  },
  {
    key: 'learning-people',
    labelMy: 'ပညာ / လူမှု',
    labelEn: 'Learning & People', labelTh: 'การเรียนรู้ / ผู้คน', labelZh: '学习与社交',
    icons: [
      'GraduationCap',
      'BookOpen',
      'School',
      'Pencil',
      'Ruler',
      'Globe',
      'Languages',
      'Users',
      'Heart',
      'MessageCircle',
      'Library',
      'ScrollText',
    ],
  },
  {
    key: 'other',
    labelMy: 'အခြား',
    labelEn: 'Other', labelTh: 'อื่น ๆ', labelZh: '其他',
    icons: [
      'Tag',
      'Shield',
      'MoreHorizontal',
      'ArrowLeftRight',
      'Star',
      'Bell',
      'Sun',
      'Moon',
      'Cloud',
      'Umbrella',
      'Flame',
      'Snowflake',
      'Recycle',
      'Lock',
      'Flag',
      'Settings',
    ],
  },
];

export const AVAILABLE_CATEGORY_ICONS: string[] =
  CATEGORY_ICON_GROUPS.flatMap((g) => g.icons);

interface CategoryIconProps {
  name?: string;
  iconName?: string;
  /** Category id: default ids resolve to their pictorial icon. */
  categoryId?: string | null;
  className?: string;
  size?: number;
  /** [v7.7.89] Skip the animated and pictorial branches and draw
   *  the line glyph directly. This is the fallback a pictorial
   *  picture shows when its file cannot load — without it the
   *  fallback would resolve the same broken picture again. */
  glyphOnly?: boolean;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, iconName, categoryId, className = 'w-5 h-5', size, glyphOnly }) => {
  const iconProps = { className, size, strokeWidth: 1.8 };
  const rawValue = iconName || name || 'Tag';

  // [v7.6.93, restored v7.7.17] Animated icons: an explicit `anim:`
  // value wins over both the pictorial branch and the
  // default-category map, so a default category never masks it.
  const animatedKey = glyphOnly ? null : parseAnimatedValue(rawValue);
  if (animatedKey) {
    return <AnimatedIcon iconKey={animatedKey} className={className} size={size} />;
  }

  // [v7.6.47, restored v7.7.17] Pictorial icons: an explicit `pic:`
  // value, or a default category still on its seeded icon, renders
  // the bundled picture instead of the lucide glyph. The picture
  // is a full circle, so it keeps the caller's size and clips to
  // round; unknown values fall through to the lucide switch below
  // (never a broken image).
  const pictorialKey = glyphOnly ? null : resolvePictorialIcon({ categoryId, iconName: rawValue });
  if (pictorialKey) {
    // [v7.7.89] Never the browser's blue '?': if the picture file
    // fails or hangs, the category's own line glyph shows at once
    // while the picture retries quietly (see PictorialImg).
    return (
      <PictorialImg
        src={pictorialIconUrl(pictorialKey)}
        alt=""
        draggable={false}
        className={`${className} rounded-full object-cover shrink-0`}
        fallback={<CategoryIcon name={rawValue} categoryId={categoryId} className={className} size={size} glyphOnly />}
      />
    );
  }

  const targetName = resolveLucideCategoryIcon(rawValue, categoryId);

  switch (targetName) {
    case 'Utensils':
      return <Utensils {...iconProps} />;
    case 'Coffee':
      return <Coffee {...iconProps} />;
    case 'Pizza':
      return <Pizza {...iconProps} />;
    case 'Croissant':
      return <Croissant {...iconProps} />;
    case 'CakeSlice':
      return <CakeSlice {...iconProps} />;
    case 'IceCreamCone':
      return <IceCreamCone {...iconProps} />;
    case 'Beer':
      return <Beer {...iconProps} />;
    case 'Wine':
      return <Wine {...iconProps} />;
    case 'Milk':
      return <Milk {...iconProps} />;
    case 'Egg':
      return <Egg {...iconProps} />;
    case 'Fish':
      return <Fish {...iconProps} />;
    case 'Apple':
      return <Apple {...iconProps} />;
    case 'Carrot':
      return <Carrot {...iconProps} />;
    case 'Salad':
      return <Salad {...iconProps} />;
    case 'Soup':
      return <Soup {...iconProps} />;
    case 'Sandwich':
      return <Sandwich {...iconProps} />;
    case 'Candy':
      return <Candy {...iconProps} />;
    case 'Cookie':
      return <Cookie {...iconProps} />;
    case 'CupSoda':
      return <CupSoda {...iconProps} />;
    case 'Martini':
      return <Martini {...iconProps} />;
    case 'ChefHat':
      return <ChefHat {...iconProps} />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed {...iconProps} />;
    case 'Drumstick':
      return <Drumstick {...iconProps} />;
    case 'Cherry':
      return <Cherry {...iconProps} />;
    case 'Grape':
      return <Grape {...iconProps} />;
    case 'Donut':
      return <Donut {...iconProps} />;
    case 'ShoppingBag':
      return <ShoppingBag {...iconProps} />;
    case 'ShoppingCart':
      return <ShoppingCart {...iconProps} />;
    case 'Store':
      return <Store {...iconProps} />;
    case 'Home':
      return <Home {...iconProps} />;
    case 'Baby':
      return <Baby {...iconProps} />;
    case 'Shirt':
      return <Shirt {...iconProps} />;
    case 'Armchair':
      return <Armchair {...iconProps} />;
    case 'Sofa':
      return <Sofa {...iconProps} />;
    case 'Lamp':
      return <Lamp {...iconProps} />;
    case 'BedDouble':
      return <BedDouble {...iconProps} />;
    case 'Glasses':
      return <Glasses {...iconProps} />;
    case 'Watch':
      return <Watch {...iconProps} />;
    case 'Gem':
      return <Gem {...iconProps} />;
    case 'Dog':
      return <Dog {...iconProps} />;
    case 'Cat':
      return <Cat {...iconProps} />;
    case 'Flower2':
      return <Flower2 {...iconProps} />;
    case 'Hammer':
      return <Hammer {...iconProps} />;
    case 'Lightbulb':
      return <Lightbulb {...iconProps} />;
    case 'KeyRound':
      return <KeyRound {...iconProps} />;
    case 'Backpack':
      return <Backpack {...iconProps} />;
    case 'Car':
      return <Car {...iconProps} />;
    case 'Bus':
      return <Bus {...iconProps} />;
    case 'Fuel':
      return <Fuel {...iconProps} />;
    case 'Wrench':
      return <Wrench {...iconProps} />;
    case 'Plane':
      return <Plane {...iconProps} />;
    case 'Bike':
      return <Bike {...iconProps} />;
    case 'TrainFront':
      return <TrainFront {...iconProps} />;
    case 'Ship':
      return <Ship {...iconProps} />;
    case 'Anchor':
      return <Anchor {...iconProps} />;
    case 'MapPin':
      return <MapPin {...iconProps} />;
    case 'Compass':
      return <Compass {...iconProps} />;
    case 'Gauge':
      return <Gauge {...iconProps} />;
    case 'Truck':
      return <Truck {...iconProps} />;
    case 'Route':
      return <Route {...iconProps} />;
    case 'Tent':
      return <Tent {...iconProps} />;
    case 'Mountain':
      return <Mountain {...iconProps} />;
    case 'Luggage':
      return <Luggage {...iconProps} />;
    case 'HeartPulse':
      return <HeartPulse {...iconProps} />;
    case 'HeartHandshake':
      return <HeartHandshake {...iconProps} />;
    case 'Dumbbell':
      return <Dumbbell {...iconProps} />;
    case 'Stethoscope':
      return <Stethoscope {...iconProps} />;
    case 'Pill':
      return <Pill {...iconProps} />;
    case 'Syringe':
      return <Syringe {...iconProps} />;
    case 'Thermometer':
      return <Thermometer {...iconProps} />;
    case 'Activity':
      return <Activity {...iconProps} />;
    case 'Brain':
      return <Brain {...iconProps} />;
    case 'Eye':
      return <Eye {...iconProps} />;
    case 'Bandage':
      return <Bandage {...iconProps} />;
    case 'Ambulance':
      return <Ambulance {...iconProps} />;
    case 'PersonStanding':
      return <PersonStanding {...iconProps} />;
    case 'Scale':
      return <Scale {...iconProps} />;
    case 'Footprints':
      return <Footprints {...iconProps} />;
    case 'Bone':
      return <Bone {...iconProps} />;
    case 'Briefcase':
      return <Briefcase {...iconProps} />;
    case 'Laptop':
      return <Laptop {...iconProps} />;
    case 'TrendingUp':
      return <TrendingUp {...iconProps} />;
    case 'Coins':
      return <Coins {...iconProps} />;
    case 'Landmark':
      return <Landmark {...iconProps} />;
    case 'Banknote':
      return <Banknote {...iconProps} />;
    case 'CreditCard':
      return <CreditCard {...iconProps} />;
    case 'Smartphone':
      return <Smartphone {...iconProps} />;
    case 'Zap':
      return <Zap {...iconProps} />;
    case 'Wifi':
      return <Wifi {...iconProps} />;
    case 'Calculator':
      return <Calculator {...iconProps} />;
    case 'Wallet':
      return <Wallet {...iconProps} />;
    case 'PiggyBank':
      return <PiggyBank {...iconProps} />;
    case 'HandCoins':
      return <HandCoins {...iconProps} />;
    case 'Receipt':
      return <Receipt {...iconProps} />;
    case 'ChartPie':
      return <ChartPie {...iconProps} />;
    case 'Building2':
      return <Building2 {...iconProps} />;
    case 'Clock':
      return <Clock {...iconProps} />;
    case 'FileText':
      return <FileText {...iconProps} />;
    case 'Presentation':
      return <Presentation {...iconProps} />;
    case 'Film':
      return <Film {...iconProps} />;
    case 'Music':
      return <Music {...iconProps} />;
    case 'Tv':
      return <Tv {...iconProps} />;
    case 'Gift':
      return <Gift {...iconProps} />;
    case 'Sparkles':
      return <Sparkles {...iconProps} />;
    case 'Guitar':
      return <Guitar {...iconProps} />;
    case 'Headphones':
      return <Headphones {...iconProps} />;
    case 'Gamepad2':
      return <Gamepad2 {...iconProps} />;
    case 'Trophy':
      return <Trophy {...iconProps} />;
    case 'Medal':
      return <Medal {...iconProps} />;
    case 'Dices':
      return <Dices {...iconProps} />;
    case 'Clapperboard':
      return <Clapperboard {...iconProps} />;
    case 'Palette':
      return <Palette {...iconProps} />;
    case 'Puzzle':
      return <Puzzle {...iconProps} />;
    case 'PartyPopper':
      return <PartyPopper {...iconProps} />;
    case 'Mic':
      return <Mic {...iconProps} />;
    case 'Ticket':
      return <Ticket {...iconProps} />;
    case 'GraduationCap':
      return <GraduationCap {...iconProps} />;
    case 'BookOpen':
      return <BookOpen {...iconProps} />;
    case 'School':
      return <School {...iconProps} />;
    case 'Pencil':
      return <Pencil {...iconProps} />;
    case 'Ruler':
      return <Ruler {...iconProps} />;
    case 'Globe':
      return <Globe {...iconProps} />;
    case 'Languages':
      return <Languages {...iconProps} />;
    case 'Users':
      return <Users {...iconProps} />;
    case 'Heart':
      return <Heart {...iconProps} />;
    case 'MessageCircle':
      return <MessageCircle {...iconProps} />;
    case 'Library':
      return <Library {...iconProps} />;
    case 'ScrollText':
      return <ScrollText {...iconProps} />;
    case 'Tag':
      return <Tag {...iconProps} />;
    case 'Shield':
      return <Shield {...iconProps} />;
    case 'ArrowLeftRight':
      return <ArrowLeftRight {...iconProps} />;
    case 'Star':
      return <Star {...iconProps} />;
    case 'Bell':
      return <Bell {...iconProps} />;
    case 'Sun':
      return <Sun {...iconProps} />;
    case 'Moon':
      return <Moon {...iconProps} />;
    case 'Cloud':
      return <Cloud {...iconProps} />;
    case 'Umbrella':
      return <Umbrella {...iconProps} />;
    case 'Flame':
      return <Flame {...iconProps} />;
    case 'Snowflake':
      return <Snowflake {...iconProps} />;
    case 'Recycle':
      return <Recycle {...iconProps} />;
    case 'Lock':
      return <Lock {...iconProps} />;
    case 'Flag':
      return <Flag {...iconProps} />;
    case 'Settings':
      return <Settings {...iconProps} />;
    case 'PlusCircle':
      return <PlusCircle {...iconProps} />;
    case 'AlarmClock':
      return <AlarmClock {...iconProps} />;
    case 'Award':
      return <Award {...iconProps} />;
    case 'CarTaxiFront':
      return <CarTaxiFront {...iconProps} />;
    case 'ChartLine':
      return <ChartLine {...iconProps} />;
    case 'Disc3':
      return <Disc3 {...iconProps} />;
    case 'Droplets':
      return <Droplets {...iconProps} />;
    case 'Mail':
      return <Mail {...iconProps} />;
    case 'Package':
      return <Package {...iconProps} />;
    default:
      return <MoreHorizontal {...iconProps} />;
  }
};

/**
 * [v7.6.47] The coloured icon tile used across list rows, pickers,
 * calendars and budget views. When the category resolves to a
 * pictorial icon, the picture IS the tile (full-bleed circle, no
 * coloured background div); otherwise the classic coloured tile
 * with the white lucide glyph renders exactly as before. Size and
 * rounding are split into separate props so the pictorial branch
 * never carries a conflicting rounding class.
 */
/** Saturated fallback when a stored colour is unusable under a white glyph. */
export function tileBackground(color?: string | null): string {
  const raw = (color || '').trim();
  const hex = raw.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!hex) return '#7C3AED';
  const h = hex[1].length === 3 ? hex[1].split('').map((c) => c + c).join('') : hex[1];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.72 ? '#7C3AED' : raw;
}

export interface CategoryTileProps {
  categoryId?: string | null;
  icon?: string | null;
  /** Background colour of the lucide fallback tile. */
  color?: string;
  /** Tile size classes only, e.g. 'w-10 h-10 sm:w-11 sm:h-11'. */
  sizeClassName?: string;
  /** Rounding for the lucide tile only, e.g. 'rounded-2xl'. */
  roundedClassName?: string;
  /** Glyph size for the lucide fallback, e.g. 'w-5 h-5'. */
  iconClassName?: string;
  /** Extra classes (shadows, text colour) applied to both branches. */
  extraClassName?: string;
}

export const CategoryTile: React.FC<CategoryTileProps> = ({
  categoryId,
  icon,
  color,
  sizeClassName = 'w-10 h-10',
  roundedClassName = 'rounded-xl',
  iconClassName = 'w-5 h-5',
  extraClassName = '',
}) => {
  // [v7.6.93, restored v7.7.17] Animated icons first: the pictorial
  // branch below must never swallow an `anim:` value.
  const animatedKey = parseAnimatedValue(icon);
  if (animatedKey) {
    return (
      <div className={`${sizeClassName} flex items-center justify-center shrink-0 ${extraClassName}`}>
        <AnimatedIcon iconKey={animatedKey} className="w-full h-full" />
      </div>
    );
  }
  // Lucide tile: semantic colour tile with the white glyph. Stored
  // colours can be missing, invalid, or near-white (pictorial era
  // pastels) — a white glyph on those is invisible, so fall back
  // to a saturated tile whenever the colour cannot carry white.
  // [v7.7.89] Built first because it is ALSO what a pictorial tile
  // shows when its picture file cannot load (glyphOnly, so the
  // fallback can never resolve the same broken picture again).
  const bg = tileBackground(color);
  const glyphTile = (
    <div
      data-category-glyph-tile="true"
      className={`${sizeClassName} ${roundedClassName} flex items-center justify-center shrink-0 ${extraClassName}`}
      style={{ backgroundColor: bg }}
    >
      <CategoryIcon name={icon || 'Tag'} categoryId={categoryId} className={`text-white ${iconClassName}`} glyphOnly />
    </div>
  );
  // [v7.6.47, restored v7.7.17] Pictorial tile: the picture IS the
  // tile (full-bleed circle, no coloured background div).
  // [v7.7.89] Never the browser's blue '?': a failed or hanging
  // picture shows the coloured glyph tile above at once while it
  // retries quietly (see PictorialImg).
  const pictorialKey = resolvePictorialIcon({ categoryId, iconName: icon });
  if (pictorialKey) {
    return (
      <PictorialImg
        src={pictorialIconUrl(pictorialKey)}
        alt=""
        draggable={false}
        className={`${sizeClassName} rounded-full object-cover shrink-0 ${extraClassName}`}
        fallback={glyphTile}
      />
    );
  }
  return glyphTile;
};
