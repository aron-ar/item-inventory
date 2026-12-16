const demoUsers = [
  {
    id: "user-001",
    displayName: "User1"
  },
  {
    id: "user-002",
    displayName: "User2"
  },
  {
    id: "user-003",
    displayName: "User3"
  }
];

const categoryDefinitions = [
  {
    id: "vehicles",
    name: "Vehicles",
    subcategories: [
      "Cars",
      "Motorcycles",
      "Bicycles",
      "Scooters and E-bikes",
      "Boats and Watercraft",
      "Motorhomes and Campers",
      "Parts and Accessories"
    ]
  },
  {
    id: "electronics",
    name: "Electronics",
    subcategories: [
      "Audio",
      "Computers",
      "Phones",
      "Cameras",
      "Wearables",
      "Video Games",
      "Smart Home",
      "TVs and Displays",
      "Cables and Chargers",
      "Batteries"
    ]
  },
  {
    id: "tools",
    name: "Tools",
    subcategories: [
      "Hand Tools",
      "Power Tools",
      "Measuring Tools",
      "Automotive Tools"
    ]
  },
  {
    id: "appliances",
    name: "Appliances",
    subcategories: [
      "Kitchen Appliances",
      "Laundry Appliances",
      "Climate Control",
      "Vacuums and Cleaning"
    ]
  },
  {
    id: "furniture",
    name: "Furniture",
    subcategories: [
      "Seating",
      "Tables and Desks",
      "Storage",
      "Beds and Mattresses",
      "Outdoor Furniture"
    ]
  },
  {
    id: "sports-and-recreation",
    name: "Sports and Recreation",
    subcategories: [
      "Sports Equipment",
      "Outdoor Recreation",
      "Team Sports",
      "Water Sports",
      "Winter Sports",
      "Camping and Hiking"
    ]
  },
  {
    id: "music-and-instruments",
    name: "Music and Instruments",
    subcategories: [
      "Guitars",
      "Keyboards and Pianos",
      "Drums and Percussion",
      "Wind Instruments",
      "DJ and Production",
      "Recording Equipment"
    ]
  },
  {
    id: "home-and-garden",
    name: "Home and Garden",
    subcategories: [
      "Decor",
      "Lighting",
      "Plants and Gardening",
      "Outdoor Living",
      "Kitchen Utensils",
      "Office and Stationery",
      "Bedding and Home Textiles"
    ]
  },
  {
    id: "books-and-media",
    name: "Books and Media",
    subcategories: [
      "Books",
      "Movies and TV",
      "Music Albums",
      "Video Games",
      "Vinyl Records"
    ]
  },
  {
    id: "clothing-and-fashion",
    name: "Clothing and Fashion",
    subcategories: [
      "T-shirts and Tops",
      "Pants",
      "Outerwear",
      "Footwear",
      "Bags and Luggage",
      "Dresses and Jumpsuits",
      "Sportswear",
      "Swimwear",
      "Underwear and Socks",
      "Sleepwear and Loungewear"
    ]
  },
  {
    id: "toys-and-games",
    name: "Toys and Games",
    subcategories: [
      "Board Games",
      "Action Figures",
      "Building Sets",
      "Puzzles",
      "Educational Toys"
    ]
  },
  {
    id: "arts-and-crafts",
    name: "Arts and Crafts",
    subcategories: [
      "Drawing and Painting",
      "Sculpting and Modeling",
      "Sewing and Textiles",
      "Craft Supplies"
    ]
  },
  {
    id: "jewelry-and-accessories",
    name: "Jewelry and Accessories",
    subcategories: [
      "Watches",
      "Rings and Necklaces",
      "Bracelets",
      "Fashion Accessories"
    ]
  },
  {
    id: "pets",
    name: "Pets",
    subcategories: [
      "Dog Accessories",
      "Cat Accessories",
      "Bird Accessories",
      "Aquariums and Fish",
      "Small Animals"
    ]
  },
  {
    id: "collectibles",
    name: "Collectibles",
    subcategories: [
      "Trading Cards",
      "Coins and Currency",
      "Stamps",
      "Sports Memorabilia",
      "Antiques"
    ]
  },
  {
    id: "food-and-grocery",
    name: "Food and Grocery",
    subcategories: [
      "Pantry and Dry Goods",
      "Fresh Fruits and Vegetables",
      "Dairy and Eggs",
      "Meat and Seafood",
      "Beverages",
      "Snacks and Confectionery",
      "Frozen Foods",
      "Bakery",
      "Condiments and Sauces",
      "Spices and Seasonings",
      "Healthy Foods",
      "Baby Food"
    ]
  },
  {
    id: "health-and-medicine",
    name: "Health and Medicine",
    subcategories: [
      "Medications",
      "First Aid",
      "Medical Devices",
      "Vitamins and Supplements"
    ]
  },
  {
    id: "personal-care-and-beauty",
    name: "Personal Care and Beauty",
    subcategories: [
      "Skincare",
      "Hair Care",
      "Makeup",
      "Fragrances",
      "Oral Care",
      "Bath and Body",
      "Shaving and Grooming"
    ]
  },
  {
    id: "others",
    name: "Others",
    subcategories: []
  }
];

// Transforma las definiciones de categorias en una colección plana de categorías
function createCategories() {
  const categories = [];

  categoryDefinitions.forEach((definition, index) => {
    // Agrega categoorias principales
    categories.push({
      id: definition.id,
      name: definition.name,
      parentId: null,
      sortOrder: index + 1
    });

    // Agrega sus subcategorías
    definition.subcategories.forEach((subcategory, subIndex) => {
      const subcategoryId = subcategory
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      categories.push({
        id: `${definition.id}-${subcategoryId}`,
        name: subcategory,
        parentId: definition.id,
        sortOrder: subIndex + 1
      });
    });
  });

  return categories;
}

// Construye y devuelve la estructura inicial completa que necesita el backend.
export function createInitialData() {
  const createdAt = new Date().toISOString();

  return {
    users: demoUsers.map((user) => ({
      ...user,
      createdAt
    })),
    items: [],
    groups: [],
    groupMembers: [],
    groupInvitations: [],
    itemShares: [],
    notes: [],
    publicLinks: [],
    categories: createCategories()
  };
}
