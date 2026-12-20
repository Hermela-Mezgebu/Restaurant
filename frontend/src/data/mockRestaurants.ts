export interface MockMenuItem {
  id: number;
  restaurant_id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  is_available: boolean;
}

export interface MockReview {
  id: number;
  rating: number;
  comment: string;
  user: {
    id: number;
    name: string;
  };
  created_at: string;
}

export interface MockTable {
  id: number;
  restaurant_id: number;
  table_number: number;
  capacity: number;
  seating_type: string;
  status: 'available' | 'reserved' | 'occupied';
}

export interface MockRestaurant {
  id: number;
  name: string;
  description: string;
  image: string;
  photos: string[];
  cuisine_type: string;
  cuisine: string;
  address: string;
  city: string;
  location: string;
  rating: number;
  reviews_count: number;
  price_range: '$' | '$$' | '$$$' | '$$$$';
  phone: string;
  website: string;
  opening_time: string;
  closing_time: string;
  available_booking_times: string[];
  availability_status: 'available' | 'limited' | 'waitlist';
  is_active: boolean;
  approved: boolean;
  isDemo: true;
  tables: MockTable[];
  menu_items: MockMenuItem[];
  reviews: MockReview[];
}

export const MOCK_RESTAURANTS: MockRestaurant[] = [
  {
    id: 101,
    name: 'Bella Italia',
    description:
      'Authentic Italian cuisine crafted with handmade fresh pasta, wood-fired Neapolitan pizzas, and an intimate candlelit dining room in Bole.',
    image:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80',
    ],
    cuisine_type: 'Italian',
    cuisine: 'Italian',
    address: 'Cameroon Street, Bole',
    city: 'Addis Ababa',
    location: 'Bole, Addis Ababa',
    rating: 4.8,
    reviews_count: 142,
    price_range: '$$$',
    phone: '+251 11 661 2045',
    website: 'https://bellaitalia.example.com',
    opening_time: '11:30',
    closing_time: '23:00',
    available_booking_times: ['12:00', '13:00', '18:00', '19:00', '19:30', '20:30', '21:00'],
    availability_status: 'available',
    is_active: true,
    approved: true,
    isDemo: true,
    tables: [
      { id: 1011, restaurant_id: 101, table_number: 1, capacity: 2, seating_type: 'window', status: 'available' },
      { id: 1012, restaurant_id: 101, table_number: 2, capacity: 4, seating_type: 'booth', status: 'available' },
      { id: 1013, restaurant_id: 101, table_number: 3, capacity: 4, seating_type: 'terrace', status: 'available' },
      { id: 1014, restaurant_id: 101, table_number: 4, capacity: 6, seating_type: 'standard', status: 'available' },
    ],
    menu_items: [
      {
        id: 10101,
        restaurant_id: 101,
        name: 'Truffle Tagliatelle',
        description: 'Handmade egg ribbon pasta with roasted wild mushrooms and aged Parmigiano.',
        price: 22.5,
        category: 'Main Course',
        is_available: true,
      },
      {
        id: 10102,
        restaurant_id: 101,
        name: 'Margherita Verace',
        description: 'San Marzano tomato, fior di latte mozzarella, fresh basil, and extra-virgin olive oil.',
        price: 16.0,
        category: 'Main Course',
        is_available: true,
      },
      {
        id: 10103,
        restaurant_id: 101,
        name: 'Burrata & Heirloom Tomato',
        description: 'Creamy Puglia burrata with aged balsamic reduction and toasted sourdough.',
        price: 13.5,
        category: 'Appetizers',
        is_available: true,
      },
      {
        id: 10104,
        restaurant_id: 101,
        name: 'Classic Tiramisu',
        description: 'Espresso-soaked savoiardi layered with whipped mascarpone cream.',
        price: 9.5,
        category: 'Desserts',
        is_available: true,
      },
    ],
    reviews: [
      {
        id: 1,
        rating: 5,
        comment: 'Handmade pasta and warm evening ambience—easily one of our favorite date spots.',
        user: { id: 10, name: 'Selamawit T.' },
        created_at: '2026-11-18T19:30:00Z',
      },
      {
        id: 2,
        rating: 5,
        comment: 'Wood-fired pizza crust is crisp and authentic. Attentive table service.',
        user: { id: 11, name: 'Dawit K.' },
        created_at: '2026-11-10T20:15:00Z',
      },
    ],
  },
  {
    id: 102,
    name: 'Urban Grill',
    description:
      'Contemporary open-flame steakhouse and skyline lounge featuring dry-aged prime cuts, grilled seafood, and signature craft mocktails.',
    image:
      'https://images.unsplash.com/photo-1550966871-3ed3cdb51f3a?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1550966871-3ed3cdb51f3a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
    ],
    cuisine_type: 'American',
    cuisine: 'American',
    address: 'Guinea Conakry Street, Kazanchis',
    city: 'Addis Ababa',
    location: 'Kazanchis, Addis Ababa',
    rating: 4.7,
    reviews_count: 98,
    price_range: '$$$',
    phone: '+251 11 552 8890',
    website: 'https://urbangrill.example.com',
    opening_time: '12:00',
    closing_time: '23:30',
    available_booking_times: ['12:30', '18:00', '18:30', '19:30', '20:00', '21:00'],
    availability_status: 'available',
    is_active: true,
    approved: true,
    isDemo: true,
    tables: [
      { id: 1021, restaurant_id: 102, table_number: 1, capacity: 2, seating_type: 'bar', status: 'available' },
      { id: 1022, restaurant_id: 102, table_number: 2, capacity: 4, seating_type: 'booth', status: 'available' },
      { id: 1023, restaurant_id: 102, table_number: 3, capacity: 6, seating_type: 'terrace', status: 'available' },
      { id: 1024, restaurant_id: 102, table_number: 4, capacity: 8, seating_type: 'standard', status: 'available' },
    ],
    menu_items: [
      {
        id: 10201,
        restaurant_id: 102,
        name: 'Chargrilled Ribeye Steak',
        description: 'Dry-aged 350g ribeye with rosemary garlic butter and roasted baby potatoes.',
        price: 34.0,
        category: 'Main Course',
        is_available: true,
      },
      {
        id: 10202,
        restaurant_id: 102,
        name: 'Smoked Brisket Sliders',
        description: '12-hour hickory smoked beef brisket on brioche buns with caramelized onions.',
        price: 15.5,
        category: 'Appetizers',
        is_available: true,
      },
      {
        id: 10203,
        restaurant_id: 102,
        name: 'Molten Dark Chocolate Cake',
        description: 'Warm chocolate fondant served with Tahitian vanilla gelato.',
        price: 10.0,
        category: 'Desserts',
        is_available: true,
      },
    ],
    reviews: [
      {
        id: 3,
        rating: 5,
        comment: 'The skyline terrace at sunset and perfectly seared ribeye made for an unforgettable night.',
        user: { id: 12, name: 'Michael B.' },
        created_at: '2026-11-15T21:00:00Z',
      },
    ],
  },
  {
    id: 103,
    name: 'Golden Spoon',
    description:
      'Refined Ethiopian & heritage fusion kitchen celebrating traditional Mesob hospitality, artisanal Buna coffee ceremonies, and seasonal tasting platters.',
    image:
      'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80',
    ],
    cuisine_type: 'Ethiopian Fusion',
    cuisine: 'Ethiopian Fusion',
    address: 'South African Street, Old Airport',
    city: 'Addis Ababa',
    location: 'Old Airport, Addis Ababa',
    rating: 4.9,
    reviews_count: 215,
    price_range: '$$',
    phone: '+251 11 371 4411',
    website: 'https://goldenspoon.example.com',
    opening_time: '11:00',
    closing_time: '22:30',
    available_booking_times: ['12:00', '13:00', '18:00', '19:00', '19:30', '20:00'],
    availability_status: 'available',
    is_active: true,
    approved: true,
    isDemo: true,
    tables: [
      { id: 1031, restaurant_id: 103, table_number: 1, capacity: 4, seating_type: 'mesob', status: 'available' },
      { id: 1032, restaurant_id: 103, table_number: 2, capacity: 2, seating_type: 'window', status: 'available' },
      { id: 1033, restaurant_id: 103, table_number: 3, capacity: 6, seating_type: 'mesob', status: 'available' },
      { id: 1034, restaurant_id: 103, table_number: 4, capacity: 4, seating_type: 'standard', status: 'available' },
    ],
    menu_items: [
      {
        id: 10301,
        restaurant_id: 103,
        name: "Royal Ye'tsom Beyaynetu",
        description: 'Chef-curated vegan fasting platter on 100% pure teff injera with spiced lentils and greens.',
        price: 16.5,
        category: 'Main Course',
        is_available: true,
      },
      {
        id: 10302,
        restaurant_id: 103,
        name: 'Signature Shekla Tibs',
        description: 'Sizzling prime beef tenderloin sautéed with rosemary, berbere butter, and fresh jalapeño.',
        price: 21.0,
        category: 'Main Course',
        is_available: true,
      },
      {
        id: 10303,
        restaurant_id: 103,
        name: 'Jebena Buna Ceremony',
        description: 'Freshly roasted Yirgacheffe coffee brewed tableside with frankincense and roasted barley.',
        price: 7.5,
        category: 'Beverages',
        is_available: true,
      },
    ],
    reviews: [
      {
        id: 4,
        rating: 5,
        comment: 'The private mesob seating and traditional coffee ceremony made our family celebration truly special.',
        user: { id: 13, name: 'Rahel G.' },
        created_at: '2026-11-22T18:45:00Z',
      },
    ],
  },
  {
    id: 104,
    name: 'The Garden Table',
    description:
      'Sunlit botanical courtyard restaurant offering farm-to-table Mediterranean bowls, vegan Ye’tsom specialties, and herbal infusions in Sarbet.',
    image:
      'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=80',
    ],
    cuisine_type: 'Mediterranean',
    cuisine: 'Mediterranean',
    address: 'Pushkin Square, Sarbet',
    city: 'Addis Ababa',
    location: 'Sarbet, Addis Ababa',
    rating: 4.8,
    reviews_count: 118,
    price_range: '$$',
    phone: '+251 11 372 1900',
    website: 'https://gardentable.example.com',
    opening_time: '09:00',
    closing_time: '22:00',
    available_booking_times: ['11:30', '12:30', '13:30', '18:00', '19:00', '20:00'],
    availability_status: 'available',
    is_active: true,
    approved: true,
    isDemo: true,
    tables: [
      { id: 1041, restaurant_id: 104, table_number: 1, capacity: 2, seating_type: 'garden', status: 'available' },
      { id: 1042, restaurant_id: 104, table_number: 2, capacity: 4, seating_type: 'terrace', status: 'available' },
      { id: 1043, restaurant_id: 104, table_number: 3, capacity: 6, seating_type: 'standard', status: 'available' },
    ],
    menu_items: [
      {
        id: 10401,
        restaurant_id: 104,
        name: 'Roasted Cauliflower & Tahini Bowl',
        description: 'Charred highland cauliflower, pomegranate, herbed quinoa, and lemon tahini dressing.',
        price: 14.5,
        category: 'Main Course',
        is_available: true,
      },
      {
        id: 10402,
        restaurant_id: 104,
        name: 'Artisan Mezze Trio',
        description: 'Whipped hummus, smoky baba ganoush, marinated olives, and warm flatbread.',
        price: 11.0,
        category: 'Appetizers',
        is_available: true,
      },
    ],
    reviews: [
      {
        id: 5,
        rating: 5,
        comment: 'Lush courtyard seating and incredible plant-based fasting options.',
        user: { id: 14, name: 'Hannah M.' },
        created_at: '2026-11-20T13:10:00Z',
      },
    ],
  },
  {
    id: 105,
    name: 'Ocean Breeze',
    description:
      'Coastal seafood and Japanese-inspired raw bar featuring fresh grilled catch, artisanal sushi platters, and panoramic evening seating.',
    image:
      'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=1200&q=80',
    ],
    cuisine_type: 'Japanese',
    cuisine: 'Japanese',
    address: 'Churchill Avenue, Piazza',
    city: 'Addis Ababa',
    location: 'Piazza, Addis Ababa',
    rating: 4.7,
    reviews_count: 86,
    price_range: '$$$$',
    phone: '+251 11 111 7740',
    website: 'https://oceanbreeze.example.com',
    opening_time: '12:00',
    closing_time: '23:00',
    available_booking_times: ['12:30', '18:30', '19:30', '20:30'],
    availability_status: 'limited',
    is_active: true,
    approved: true,
    isDemo: true,
    tables: [
      { id: 1051, restaurant_id: 105, table_number: 1, capacity: 2, seating_type: 'window', status: 'available' },
      { id: 1052, restaurant_id: 105, table_number: 2, capacity: 4, seating_type: 'booth', status: 'available' },
      { id: 1053, restaurant_id: 105, table_number: 3, capacity: 6, seating_type: 'standard', status: 'available' },
    ],
    menu_items: [
      {
        id: 10501,
        restaurant_id: 105,
        name: 'Chef’s Omakase Sushi Platter',
        description: '14-piece nigiri and maki selection prepared to order with aged soy and fresh wasabi.',
        price: 32.0,
        category: 'Main Course',
        is_available: true,
      },
      {
        id: 10502,
        restaurant_id: 105,
        name: 'Miso Glazed Sea Bass',
        description: 'Pan-seared sea bass finished with sweet white miso glaze and sesame greens.',
        price: 29.0,
        category: 'Main Course',
        is_available: true,
      },
    ],
    reviews: [
      {
        id: 6,
        rating: 5,
        comment: 'Remarkably fresh sushi platter and serene ambiance.',
        user: { id: 15, name: 'Yonas A.' },
        created_at: '2026-11-12T20:00:00Z',
      },
    ],
  },
  {
    id: 106,
    name: 'Skyline Lounge & Bistro',
    description:
      'Elevated French bistro and rooftop balcony lounge overlooking the city lights, paired with acoustic Ethio-jazz evenings.',
    image:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&q=80',
    ],
    cuisine_type: 'French',
    cuisine: 'French',
    address: 'Bole Medhanialem Rooftop',
    city: 'Addis Ababa',
    location: 'Bole, Addis Ababa',
    rating: 4.8,
    reviews_count: 164,
    price_range: '$$$$',
    phone: '+251 11 667 3321',
    website: 'https://skylinebistro.example.com',
    opening_time: '16:00',
    closing_time: '23:30',
    available_booking_times: ['18:00', '18:30', '19:30', '20:00', '21:00'],
    availability_status: 'available',
    is_active: true,
    approved: true,
    isDemo: true,
    tables: [
      { id: 1061, restaurant_id: 106, table_number: 1, capacity: 2, seating_type: 'terrace', status: 'available' },
      { id: 1062, restaurant_id: 106, table_number: 2, capacity: 4, seating_type: 'window', status: 'available' },
      { id: 1063, restaurant_id: 106, table_number: 3, capacity: 6, seating_type: 'booth', status: 'available' },
    ],
    menu_items: [
      {
        id: 10601,
        restaurant_id: 106,
        name: 'Duck Confit & Herb Pommes',
        description: 'Slow-cooked crispy duck leg with garlic herb potatoes and cherry reduction.',
        price: 31.0,
        category: 'Main Course',
        is_available: true,
      },
      {
        id: 10602,
        restaurant_id: 106,
        name: 'Vanilla Bean Crème Brûlée',
        description: 'Silky baked custard topped with caramelized cane sugar.',
        price: 10.5,
        category: 'Desserts',
        is_available: true,
      },
    ],
    reviews: [
      {
        id: 7,
        rating: 5,
        comment: 'Best balcony view in Bole with live Ethio-jazz on Friday nights.',
        user: { id: 16, name: 'Liya S.' },
        created_at: '2026-11-25T21:30:00Z',
      },
    ],
  },
  {
    id: 107,
    name: 'Saffron Spice Table',
    description:
      'Aromatic Indian dining house featuring tandoori classics, slow-simmered curries, and abundant vegan & vegetarian specialties.',
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
    photos: [
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?auto=format&fit=crop&w=1200&q=80',
    ],
    cuisine_type: 'Indian',
    cuisine: 'Indian',
    address: 'Atlas Road, Bole',
    city: 'Addis Ababa',
    location: 'Bole, Addis Ababa',
    rating: 4.6,
    reviews_count: 74,
    price_range: '$$',
    phone: '+251 11 662 9102',
    website: 'https://saffronspice.example.com',
    opening_time: '11:30',
    closing_time: '22:30',
    available_booking_times: ['12:00', '13:00', '18:30', '19:30', '20:30'],
    availability_status: 'available',
    is_active: true,
    approved: true,
    isDemo: true,
    tables: [
      { id: 1071, restaurant_id: 107, table_number: 1, capacity: 2, seating_type: 'standard', status: 'available' },
      { id: 1072, restaurant_id: 107, table_number: 2, capacity: 4, seating_type: 'booth', status: 'available' },
      { id: 1073, restaurant_id: 107, table_number: 3, capacity: 8, seating_type: 'standard', status: 'available' },
    ],
    menu_items: [
      {
        id: 10701,
        restaurant_id: 107,
        name: 'Tandoori Paneer & Vegetable Platter',
        description: 'Charred cottage cheese and seasonal vegetables marinated in saffron yogurt.',
        price: 17.5,
        category: 'Main Course',
        is_available: true,
      },
      {
        id: 10702,
        restaurant_id: 107,
        name: 'Hyderabadi Lamb Biryani',
        description: 'Fragrant basmati rice slow-cooked with spiced lamb, saffron, and mint.',
        price: 20.5,
        category: 'Main Course',
        is_available: true,
      },
    ],
    reviews: [
      {
        id: 8,
        rating: 5,
        comment: 'Warm hospitality and wonderfully balanced spices.',
        user: { id: 17, name: 'Samuel W.' },
        created_at: '2026-11-08T19:00:00Z',
      },
    ],
  },
];
