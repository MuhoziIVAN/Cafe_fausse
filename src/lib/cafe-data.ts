// Café Fausse content, taken from the SRS (FR-2, FR-5, FR-10, FR-14).
export const contact = {
  address: "1234 Culinary Ave, Suite 100, Washington, DC 20002",
  phone: "(202) 555-4567",
  hours: [
    { days: "Monday – Saturday", time: "5:00 PM – 11:00 PM" },
    { days: "Sunday", time: "5:00 PM – 9:00 PM" },
  ],
};

export type MenuItem = { name: string; description: string; price: number };
export const menu: { category: string; items: MenuItem[] }[] = [
  { category: "Starters", items: [
    { name: "Bruschetta", description: "Fresh tomatoes, basil, olive oil, and toasted baguette slices", price: 8.5 },
    { name: "Caesar Salad", description: "Crisp romaine with homemade Caesar dressing", price: 9 },
  ]},
  { category: "Main Courses", items: [
    { name: "Grilled Salmon", description: "Served with lemon butter sauce and seasonal vegetables", price: 22 },
    { name: "Ribeye Steak", description: "12 oz prime cut with garlic mashed potatoes", price: 28 },
    { name: "Vegetable Risotto", description: "Creamy Arborio rice with wild mushrooms", price: 18 },
  ]},
  { category: "Desserts", items: [
    { name: "Tiramisu", description: "Classic Italian dessert with mascarpone", price: 7.5 },
    { name: "Cheesecake", description: "Creamy cheesecake with berry compote", price: 7 },
  ]},
  { category: "Beverages", items: [
    { name: "Red Wine (Glass)", description: "A selection of Italian reds", price: 10 },
    { name: "White Wine (Glass)", description: "Crisp and refreshing", price: 9 },
    { name: "Craft Beer", description: "Local artisan brews", price: 6 },
    { name: "Espresso", description: "Strong and aromatic", price: 3 },
  ]},
];

export const awards = [
  { title: "Culinary Excellence Award", year: "2022" },
  { title: "Restaurant of the Year", year: "2023" },
  { title: "Best Fine Dining Experience", year: "Foodie Magazine, 2023" },
];

export const reviews = [
  { quote: "Exceptional ambiance and unforgettable flavors.", source: "Gourmet Review" },
  { quote: "A must-visit restaurant for food enthusiasts.", source: "The Daily Bite" },
];

export const formatPrice = (n: number) => `$${n.toFixed(2)}`;

// Opening hours per weekday (0 = Sunday), as 24h start/end hours.
export function openingHours(day: number): { open: number; close: number } {
  return day === 0 ? { open: 17, close: 21 } : { open: 17, close: 23 };
}

// Reservation slots every 30 min, last seating one hour before close.
export function timeSlots(dateISO: string): string[] {
  if (!dateISO) return [];
  const d = new Date(`${dateISO}T12:00:00`);
  const { open, close } = openingHours(d.getDay());
  const out: string[] = [];
  for (let m = open * 60; m <= (close - 1) * 60; m += 30) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return out;
}

export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
