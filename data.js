// Reference data for the Poconos launch. Records (co-hosts, listings) live in Supabase; see seed.js for the offline fallback.
window.HM = window.HM || {};

HM.TAXONOMY = {
  hostingStyle: { "hands-on-local": "Hands-on local", "remote-systems": "Remote systems", "full-service": "Full-service" },
  propertyTiers: { budget: "Budget", "mid-range": "Mid-range", luxury: "Luxury" },
  businessType: { "family-run": "Family-run", solo: "Solo operator", "small-team": "Small team", agency: "Agency", national: "National company" },
  feeModel: { percentage: "% of revenue", flat: "Flat monthly", hybrid: "Hybrid" },
  services: ["Guest messaging", "Dynamic pricing", "Cleaning coordination", "Maintenance", "Listing setup", "Design & staging", "Licensing & permits", "Owner reporting", "Hot tub & pool care", "Photography"],
  specialties: ["Direct bookings", "Property inspections", "Concierge services", "Cleaning and turnovers", "Maintenance and repairs", "Photography", "Pricing and revenue management", "Guest messaging", "Design and setup", "Hot tubs & pools", "Lake houses", "Ski-season turnover", "Pet-friendly homes", "Luxury staging", "New-build launches", "Large groups (10+)", "Permits & STR licensing"],
  propertyTypes: ["Cabin", "Chalet", "House", "Lake house", "Lodge", "Cottage", "Townhome", "Farmhouse", "A-frame", "Condo", "Other"],
};

// Four-county Poconos. slug matches the towns table; market groups nearby towns.
HM.TOWNS = [
  { slug: "lake-harmony", name: "Lake Harmony", county: "Carbon", market: "lake-harmony" },
  { slug: "albrightsville", name: "Albrightsville", county: "Carbon", market: "lake-harmony" },
  { slug: "jim-thorpe", name: "Jim Thorpe", county: "Carbon", market: "jim-thorpe" },
  { slug: "lehighton", name: "Lehighton", county: "Carbon", market: "jim-thorpe" },
  { slug: "white-haven", name: "White Haven", county: "Carbon", market: "lake-harmony" },
  { slug: "tannersville", name: "Tannersville", county: "Monroe", market: "tannersville" },
  { slug: "pocono-pines", name: "Pocono Pines", county: "Monroe", market: "pocono-pines" },
  { slug: "pocono-lake", name: "Pocono Lake", county: "Monroe", market: "pocono-pines" },
  { slug: "long-pond", name: "Long Pond", county: "Monroe", market: "long-pond" },
  { slug: "blakeslee", name: "Blakeslee", county: "Monroe", market: "long-pond" },
  { slug: "tobyhanna", name: "Tobyhanna", county: "Monroe", market: "tobyhanna" },
  { slug: "mount-pocono", name: "Mount Pocono", county: "Monroe", market: "mount-pocono" },
  { slug: "henryville", name: "Henryville", county: "Monroe", market: "tobyhanna" },
  { slug: "east-stroudsburg", name: "East Stroudsburg", county: "Monroe", market: "east-stroudsburg" },
  { slug: "stroudsburg", name: "Stroudsburg", county: "Monroe", market: "stroudsburg" },
  { slug: "bushkill", name: "Bushkill", county: "Pike", market: "bushkill" },
  { slug: "dingmans-ferry", name: "Dingmans Ferry", county: "Pike", market: "dingmans-ferry" },
  { slug: "milford", name: "Milford", county: "Pike", market: "dingmans-ferry" },
  { slug: "shohola", name: "Shohola", county: "Pike", market: "dingmans-ferry" },
  { slug: "greentown", name: "Greentown", county: "Pike", market: "lakeville" },
  { slug: "lakeville", name: "Lakeville", county: "Wayne", market: "lakeville" },
  { slug: "hawley", name: "Hawley", county: "Wayne", market: "lakeville" },
  { slug: "lake-ariel", name: "Lake Ariel", county: "Wayne", market: "lakeville" },
  { slug: "honesdale", name: "Honesdale", county: "Wayne", market: "lakeville" },
  { slug: "gouldsboro", name: "Gouldsboro", county: "Wayne", market: "gouldsboro" },
];
HM.COUNTIES = ["Monroe", "Carbon", "Pike", "Wayne"];
HM.townBySlug = (s) => HM.TOWNS.find((t) => t.slug === s);
HM.townName = (s) => (HM.townBySlug(s) || {}).name || s;
// Approximate town centers (public map coordinates). Drive minutes are estimated from the straight-line distance with a
// 1.3 road factor at 35 mph, rounded to 5 minutes: "about 25 min away" on cards. Illustrative, not a routing engine.
HM.TOWN_COORDS = {
  "lake-harmony": [41.058, -75.613], "albrightsville": [41.004, -75.602], "jim-thorpe": [40.876, -75.732], "lehighton": [40.834, -75.714],
  "white-haven": [41.060, -75.776], "tannersville": [41.040, -75.306], "pocono-pines": [41.111, -75.455], "pocono-lake": [41.117, -75.520],
  "long-pond": [41.059, -75.465], "blakeslee": [41.097, -75.598], "tobyhanna": [41.179, -75.418], "mount-pocono": [41.122, -75.365],
  "henryville": [41.093, -75.263], "east-stroudsburg": [41.000, -75.181], "stroudsburg": [40.987, -75.195], "bushkill": [41.099, -75.004],
  "dingmans-ferry": [41.223, -74.873], "milford": [41.322, -74.803], "shohola": [41.470, -74.922], "greentown": [41.344, -75.283],
  "lakeville": [41.415, -75.284], "hawley": [41.476, -75.181], "lake-ariel": [41.440, -75.380], "honesdale": [41.577, -75.259], "gouldsboro": [41.245, -75.457],
};
// Straight-line miles between two towns, from TOWN_COORDS. Null when either town has no coordinates.
HM.milesBetween = (a, b) => {
  const A = HM.TOWN_COORDS[a], B = HM.TOWN_COORDS[b]; if (!A || !B) return null; if (a === b) return 0;
  const R = 3958.8, dLat = (B[0] - A[0]) * Math.PI / 180, dLng = (B[1] - A[1]) * Math.PI / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(A[0] * Math.PI / 180) * Math.cos(B[0] * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
HM.driveMinutes = (a, b) => {
  const A = HM.TOWN_COORDS[a], B = HM.TOWN_COORDS[b]; if (!A || !B) return null; if (a === b) return 5;
  const R = 3958.8, dLat = (B[0] - A[0]) * Math.PI / 180, dLng = (B[1] - A[1]) * Math.PI / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(A[0] * Math.PI / 180) * Math.cos(B[0] * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  const miles = 2 * R * Math.asin(Math.sqrt(h)) * 1.3;
  return Math.max(5, Math.round((miles / 35 * 60) / 5) * 5);
};


// Third-party market figures are off (CEO, Nov 4 2026). Every market section hides while this is empty.
HM.MARKET_STATS = [];
HM.MARKET_AS_OF = "";

HM.CATEGORIES = [
  { key: "cohost", label: "Co-hosts", icon: "🏡", status: "live", blurb: "Local operators who run your rental for a fee." },
  { key: "cleaner", label: "Cleaners", icon: "🧺", status: "waitlist", blurb: "Turnover crews rated on reliability and photo proof." },
  { key: "handyman", label: "Handymen & techs", icon: "🔧", status: "waitlist", blurb: "Maintenance, hot tub and pool pros who answer on a Saturday." },
  { key: "coach", label: "Coaches & advisors", icon: "🎓", status: "waitlist", blurb: "STR consultants and market advisors, filtered by market and track record." },
];
