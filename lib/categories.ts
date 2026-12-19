type Category = string | [string, Category[]];

const tree: Category[] = [
  ["Accommodation", [
    "Beach Resort", "Budget Hotel", "Guest House", "Heritage Hotel", "Hostel/PG", "Luxury Hotel"
  ]],
  "Beach",
  "Clinical Laboratory",
  ["Health & Beauty", [
    "Ayurveda Massage & Spa", "Beauty Parlours", "Dental Clinic", "Energy Healing & Energy Therapy",
    "ENT Clinic", "Eye Clinic", "Gym & Fitness", "Hospital", "Laboratory", "Pharmacy", "Wellness Center"
  ]],
  ["Other", ["Summer"]],
  "Places to Visit",
  ["Shopping", [
    "Antique Jewellery", "Books & Gifts", "Brand", "Exclusive Boutique", "Family Store",
    "Handicrafts & Art Gallery", "Hardware",
    ["Home", [
      "Antique", "Electronic Appliance", "Furniture", "Kitchen Essential", "Mobile", "Plant", "Tile/Bathroom"
    ]],
    "Jewellery", "Kid", "Lighting Store", "Liquor", "Mall", "Men", "Pet", "Planters",
    ["Pondy Special", ["Ashram Store", "Visitor Center"]],
    "Sports Wear", "Stationery", "Supermarkets", "Women"
  ]],
  ["Tour And Travel", ["Forex / Money Xchange", "Transport Office", "Travel Agency", "Two Wheeler Rental"]],
  "Toy",
  ["Wine & Dine", [
    "Briyani Special", "Café & Bakery", "Chinese Cuisine", "Continental", "Fast Food",
    "French Cuisine", "Grill; Kebab & BBQ", "Ice Cream Parlour", "Italian Restaurant",
    "Mexican Restaurant", "Microbrewery", "Multicuisine Restaurant", "North Indian", "Pizza",
    "Pure Veg Restaurant", "Restaurant", "Restobar & Pubs", "South Indian", "Vegan"
  ]]
];

type Option = {value:string; label:string; parents:string[]};

function flatten(nodes:Category[], parents:string[]=[]):Option[] {
  return nodes.flatMap(node=>{
    const [value,children]:[string,Category[]]=typeof node==="string"?[node,[]]:node;
    const label=parents.length?"—".repeat(parents.length)+" "+value:value;
    return [{value,label,parents}, ...flatten(children,[...parents,value])];
  });
}

export const categories=flatten(tree);
export const categoryNames=categories.map(option=>option.value);

export function matchingCategories(name:string) {
  return categories.filter(c=>c.value===name || c.parents.includes(name)).map(c=>c.value);
}
