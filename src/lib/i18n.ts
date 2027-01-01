export type AppLang = "en" | "hi";

export interface UiStrings {
  brandlessTag: string;
  navShop: string;
  navNew: string;
  navSale: string;
  searchPlaceholder: string;
  searchLabel: string;
  clearSearch: string;
  themeToLight: string;
  themeToDark: string;
  wishlistLabel: string;
  bagLabel: string;
  backToRail: string;
  sections: {
    men: string;
    women: string;
    boys: string;
    girls: string;
  };
  soonBadge: string;
  comingSoon: string;
  photoComingSoon: string;
  viewPiece: string;
  addToBag: string;
  inTheBag: string;
  selectSize: string;
  selectSizeFirst: string;
  tryOn: string;
  tryOnTitle: string;
  tryOnPreviewBadge: string;
  tryOnTabMannequin: string;
  tryOnTabCamera: string;
  tryOnPrivacyNote: string;
  useCamera: string;
  stopCamera: string;
  uploadPhoto: string;
  tryOnPart4Note: string;
  saleBadge: string;
  newBadge: string;
  colorPreviewBadge: string;
  priceEst: string;
  placeholderNote: string;
  dragHint: string;
  hoverHint: string;
  showingOf: (start: number, end: number, total: number) => string;
  filterSize: string;
  noMatches: string;
  wishlistTitle: (count: number) => string;
  wishlistEmpty: string;
  remove: string;
  moveToView: string;
  close: string;
  bagTitle: (count: number) => string;
  bagEmpty: string;
  freeShippingUnlocked: string;
  addMoreForFreeShipping: (amount: string) => string;
  subtotal: string;
  bagDemoNote: string;
  continueShopping: string;
  sizeGuide: string;
  sizeGuideEst: string;
  findMySize: string;
  sizeAdvisorTitle: string;
  tabFindMySize: string;
  tabSizeChart: string;
  yourSizeCheckAgain: (size: string) => string;
  estimateLabel: string;
  youthPrivacyNote: string;
  prevPiece: string;
  nextPiece: string;
  adding: string;
  loadingRail: string;
  view2dActive: string;
}

const EN: UiStrings = {
  brandlessTag: "3D RAIL",
  navShop: "Shop",
  navNew: "New Arrivals",
  navSale: "Sale",
  searchPlaceholder: "Search pieces, type, colour, fabric…",
  searchLabel: "Search",
  clearSearch: "Clear",
  themeToLight: "Light mode",
  themeToDark: "Dark mode",
  wishlistLabel: "Wishlist",
  bagLabel: "Bag",
  backToRail: "Back to rail",
  sections: {
    men: "Men",
    women: "Women",
    boys: "Boys",
    girls: "Girls",
  },
  soonBadge: "Soon",
  comingSoon: "Coming soon",
  photoComingSoon: "Photo coming soon",
  viewPiece: "View the piece",
  addToBag: "Add to bag",
  inTheBag: "In the bag",
  selectSize: "Select size",
  selectSizeFirst: "Please choose a size first",
  tryOn: "Try on",
  tryOnTitle: "Try it on yourself",
  tryOnPreviewBadge: "Preview, not exact fit",
  tryOnTabMannequin: "Mannequin",
  tryOnTabCamera: "Camera / Photo",
  tryOnPrivacyNote: "Processed in your browser · Nothing is uploaded · Camera stops on close.",
  useCamera: "Use camera",
  stopCamera: "Stop camera",
  uploadPhoto: "Upload photo",
  tryOnPart4Note: "Preview, not exact fit.",
  saleBadge: "Sale",
  newBadge: "New",
  colorPreviewBadge: "Colour preview",
  priceEst: "est.",
  placeholderNote: "Prices & measurements are placeholders",
  dragHint: "Drag, swipe or pick a type",
  hoverHint: "Hover or select a piece on the rail",
  showingOf: (start, end, total) => `Showing ${start}–${end} of ${total}`,
  filterSize: "Size",
  noMatches: "No pieces match your search.",
  wishlistTitle: (count) => `Wishlist (${count})`,
  wishlistEmpty: "No saved pieces yet. Tap Wishlist on any piece to save it here.",
  remove: "Remove",
  moveToView: "View piece",
  close: "Close",
  bagTitle: (count) => `Bag (${count})`,
  bagEmpty: "Your bag is empty.",
  freeShippingUnlocked: "Free shipping unlocked",
  addMoreForFreeShipping: (amount) => `Add ${amount} more for free shipping`,
  subtotal: "Subtotal",
  bagDemoNote: "Placeholder pricing · Demo bag saved in this browser.",
  continueShopping: "Continue shopping",
  sizeGuide: "Size guide (cm)",
  sizeGuideEst: "Estimates only",
  findMySize: "Find my size",
  sizeAdvisorTitle: "Size advisor",
  tabFindMySize: "Find my size",
  tabSizeChart: "Size chart",
  yourSizeCheckAgain: (size) => `Your size: ${size}, check again`,
  estimateLabel: "Estimate only — not an exact fit",
  youthPrivacyNote: "Height & age only · Answers are not saved.",
  prevPiece: "Previous",
  nextPiece: "Next",
  adding: "Adding…",
  loadingRail: "Loading rail…",
  view2dActive: "2D view active",
};

const HI: UiStrings = {
  brandlessTag: "3D रेल",
  navShop: "शॉप",
  navNew: "नए डिज़ाइन",
  navSale: "सेल",
  searchPlaceholder: "कपड़े, प्रकार, रंग या फ़ैब्रिक खोजें…",
  searchLabel: "खोजें",
  clearSearch: "साफ़ करें",
  themeToLight: "लाइट मोड",
  themeToDark: "डार्क मोड",
  wishlistLabel: "पसंदीदा",
  bagLabel: "बैग",
  backToRail: "रेल पर लौटें",
  sections: {
    men: "पुरुष",
    women: "महिला",
    boys: "लड़के",
    girls: "लड़कियां",
  },
  soonBadge: "जल्द",
  comingSoon: "जल्द आ रहा है",
  photoComingSoon: "फ़ोटो जल्द",
  viewPiece: "विवरण देखें",
  addToBag: "बैग में जोड़ें",
  inTheBag: "बैग में है",
  selectSize: "साइज़ चुनें",
  selectSizeFirst: "कृपया पहले साइज़ चुनें",
  tryOn: "ट्राई ऑन",
  tryOnTitle: "खुद पर ट्राई करें",
  tryOnPreviewBadge: "प्रीव्यू, सटीक फ़िट नहीं",
  tryOnTabMannequin: "मैनेक्विन",
  tryOnTabCamera: "कैमरा / फ़ोटो",
  tryOnPrivacyNote: "सब कुछ ब्राउज़र में प्रोसेस होता है · कुछ भी अपलोड नहीं · बंद करने पर कैमरा रुकता है।",
  useCamera: "कैमरा चालू करें",
  stopCamera: "कैमरा बंद करें",
  uploadPhoto: "फ़ोटो अपलोड करें",
  tryOnPart4Note: "प्रीव्यू, सटीक फ़िट नहीं।",
  saleBadge: "सेल",
  newBadge: "नया",
  colorPreviewBadge: "रंग प्रीव्यू",
  priceEst: "अनुमान",
  placeholderNote: "कीमतें और माप केवल उदाहरण हैं",
  dragHint: "खींचें, स्वाइप करें या प्रकार चुनें",
  hoverHint: "रेल पर किसी पीस को चुनें",
  showingOf: (start, end, total) => `${total} में से ${start}–${end}`,
  filterSize: "साइज़",
  noMatches: "खोज से कोई पीस नहीं मिला।",
  wishlistTitle: (count) => `पसंदीदा (${count})`,
  wishlistEmpty: "अभी कोई सेव किया हुआ पीस नहीं है।",
  remove: "हटाएं",
  moveToView: "देखें",
  close: "बंद करें",
  bagTitle: (count) => `बैग (${count})`,
  bagEmpty: "आपका बैग खाली है।",
  freeShippingUnlocked: "मुफ़्त शिपिंग अनलॉक",
  addMoreForFreeShipping: (amount) => `मुफ़्त शिपिंग के लिए ${amount} और जोड़ें`,
  subtotal: "कुल योग",
  bagDemoNote: "उदाहरण कीमतें · डेमो बैग इसी ब्राउज़र में सेव है।",
  continueShopping: "खरीदारी जारी रखें",
  sizeGuide: "साइज़ गाइड (सेमी)",
  sizeGuideEst: "केवल अनुमान",
  findMySize: "मेरा साइज़ खोजें",
  sizeAdvisorTitle: "साइज़ एडवाइज़र",
  tabFindMySize: "मेरा साइज़ खोजें",
  tabSizeChart: "साइज़ चार्ट",
  yourSizeCheckAgain: (size) => `आपका साइज़: ${size}, फिर से जांचें`,
  estimateLabel: "केवल अनुमान — सटीक माप नहीं",
  youthPrivacyNote: "केवल लंबाई और उम्र · उत्तर सेव नहीं किए जाते।",
  prevPiece: "पिछला",
  nextPiece: "अगला",
  adding: "जोड़ा जा रहा है…",
  loadingRail: "रेल लोड हो रही है…",
  view2dActive: "2D व्यू चालू",
};

export function getStrings(lang: AppLang): UiStrings {
  return lang === "hi" ? HI : EN;
}
