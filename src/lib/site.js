// Everything the client needs to confirm lives here.
export const site = {
  name: "Noyyal", // working name
  nameTamil: "நொய்யல்",
  city: "Coimbatore",
  // International format, digits only, e.g. country code 91 then the number.
  // While empty, WhatsApp opens and asks the visitor to choose a contact.
  whatsapp: "",
  // Shown in the footer once filled in.
  address: "",
  hours: "",
  phone: "",
};

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const asset = (path) => `${base}${path}`;

// x, y: where the piece sits in the hero photograph (0 to 1). edge: how far right the bride reaches
// at that height, so the camera never pushes her under the text. zoom: desktop, stacked layout.
export const pieces = [
  {
    id: "nethi",
    name: "Nethi chutti",
    tamil: "நெத்திச்சுட்டி",
    text: "It follows the parting of the hair and comes to rest on the forehead.",
    x: 0.407, y: 0.18, edge: 0.475, zoom: 2.6, phoneZoom: 1.9,
  },
  {
    id: "jimikki",
    name: "Jimikki",
    tamil: "ஜிமிக்கி",
    text: "A small gold bell that hangs from the ear stud and moves when she does.",
    x: 0.294, y: 0.42, edge: 0.46, zoom: 2.1, phoneZoom: 2.2,
  },
  {
    id: "mookuthi",
    name: "Mookuthi",
    tamil: "மூக்குத்தி",
    text: "The smallest gold she wears, and the one closest to her smile.",
    x: 0.42, y: 0.39, edge: 0.46, zoom: 3, phoneZoom: 2.5,
  },
  {
    id: "attigai",
    name: "Attigai",
    tamil: "அட்டிகை",
    text: "Worn high at the throat. Each longer necklace is chosen to sit below it.",
    x: 0.357, y: 0.6, edge: 0.557, zoom: 1.9, phoneZoom: 1.5,
  },
  {
    id: "manga",
    name: "Manga malai",
    tamil: "மாங்கா மாலை",
    text: "A necklace of small gold mangoes, a shape you will also find woven into silk.",
    x: 0.365, y: 0.82, edge: 0.575, zoom: 1.75, phoneZoom: 1.5,
  },
];

export const collections = ["Wedding gold", "Temple jewellery", "Diamonds", "Gold bangles", "Silver anklets"];

// Pexels photo ids, linked from the footer.
export const photoCredits = [
  ["Bride", 12708653],
  ["Temple necklaces", 20493946],
  ["Lakshmi set", 28347072],
  ["Diamond ring", 32792084],
  ["Bangles", 37485314],
  ["Anklet", 8752663],
  ["Silk saree", 27575174],
  ["Hands", 41254868],
];
