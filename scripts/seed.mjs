import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/fiverr_ref";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    password: String,
    headline: String,
    bio: String,
    avatarUrl: String,
    country: String,
    responseTime: String,
    ratingAvg: { type: Number, default: 0 },
    reviewsCount: { type: Number, default: 0 },
    completedOrders: { type: Number, default: 0 },
  },
  { timestamps: true },
);
userSchema.index({ name: "text", headline: "text", bio: "text" });

const gigSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    title: String,
    description: String,
    category: String,
    tags: [String],
    price: Number,
    deliveryDays: Number,
    revisions: Number,
    images: [String],
    ratingAvg: { type: Number, default: 0 },
    reviewsCount: { type: Number, default: 0 },
    ordersCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
gigSchema.index({ title: "text", description: "text", tags: "text", category: "text" });
gigSchema.index({ category: 1, price: 1 });
gigSchema.index({ createdAt: -1 });

const orderSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    gig: { type: mongoose.Schema.Types.ObjectId, ref: "Gig" },
    tier: String,
    price: Number,
    status: { type: String, default: "pending", index: true },
    requirements: String,
    dueDate: Date,
  },
  { timestamps: true },
);
orderSchema.index({ buyer: 1, gig: 1 }, { unique: true });
orderSchema.index({ seller: 1, status: 1, createdAt: -1 });

const reviewSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", unique: true },
    gig: { type: mongoose.Schema.Types.ObjectId, ref: "Gig", index: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    rating: Number,
    comment: String,
  },
  { timestamps: true },
);
reviewSchema.index({ gig: 1, createdAt: -1 });

const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    gig: { type: mongoose.Schema.Types.ObjectId, ref: "Gig" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
favoriteSchema.index({ user: 1, gig: 1 }, { unique: true });

const User = mongoose.model("User", userSchema);
const Gig = mongoose.model("Gig", gigSchema);
const Order = mongoose.model("Order", orderSchema);
const Review = mongoose.model("Review", reviewSchema);
const Favorite = mongoose.model("Favorite", favoriteSchema);

const people = [
  {
    email: "maya@fiverr.test",
    name: "Maya Chen",
    headline: "Brand identity designer",
    bio: "I help ambitious founders build brands people remember. Over eight years designing identities for startups across North America and Asia.",
    country: "Toronto, Canada",
    responseTime: "1 hour",
  },
  {
    email: "arjun@fiverr.test",
    name: "Arjun Patel",
    headline: "Full-stack developer — React & Node.js",
    bio: "I build fast, maintainable web products from first prototype to production. Specialized in React, Next.js, and Node.js APIs.",
    country: "Bengaluru, India",
    responseTime: "2 hours",
  },
  {
    email: "elena@fiverr.test",
    name: "Elena Rossi",
    headline: "Conversion copywriter for SaaS",
    bio: "Words that make products clearer and more persuasive. I write websites, emails, and landing pages for technology companies.",
    country: "Milan, Italy",
    responseTime: "3 hours",
  },
  {
    email: "sam@fiverr.test",
    name: "Sam Okafor",
    headline: "Video editor & motion designer",
    bio: "I turn raw footage into stories that hold attention. Editing, color, motion graphics, and short-form content for brands and creators.",
    country: "Lagos, Nigeria",
    responseTime: "1 hour",
  },
  {
    email: "noah@fiverr.test",
    name: "Noah Williams",
    headline: "SEO & digital marketing consultant",
    bio: "Practical, data-led growth work. I audit sites, fix technical SEO, and build content strategies that compound over time.",
    country: "Austin, United States",
    responseTime: "4 hours",
  },
  {
    email: "priya@fiverr.test",
    name: "Priya Nair",
    headline: "Illustrator & product designer",
    bio: "I draw friendly icons and interfaces that make software feel human. Figma-first workflow with quick turnarounds.",
    country: "Kochi, India",
    responseTime: "2 hours",
  },
  {
    email: "seller@fiverr.test",
    name: "Daniel Kim",
    headline: "Web developer — Shopify & WordPress",
    bio: "I design and build storefronts and business websites that load fast and convert well. Clear communication and reliable delivery.",
    country: "Seoul, South Korea",
    responseTime: "30 minutes",
  },
  {
    email: "buyer@fiverr.test",
    name: "Olivia Martin",
    headline: "Product manager at Northwind",
    bio: "I buy design, development, and writing services to help our small product team move faster.",
    country: "London, United Kingdom",
    responseTime: "1 day",
  },
];

const gigDefs = [
  {
    seller: "maya@fiverr.test",
    title: "I will design a memorable brand identity and logo",
    description:
      "You will get a distinctive, versatile brand identity built on a clear strategy. I start with a short discovery call, explore two creative directions, and refine the chosen one across logo marks, typography, color, and usage examples. Delivered in editable vector formats with a mini brand guide.",
    category: "Graphics & Design",
    tags: ["logo design", "branding", "identity"],
    price: 85,
    deliveryDays: 5,
    revisions: 3,
    images: ["/gig-1.svg"],
  },
  {
    seller: "maya@fiverr.test",
    title: "I will create a complete visual brand guideline",
    description:
      "A polished 20+ page brand guideline covering logo construction, color palette, typography, imagery direction, and real-world mockups. Perfect for teams who need consistency as they grow.",
    category: "Graphics & Design",
    tags: ["brand guide", "design system", "branding"],
    price: 160,
    deliveryDays: 7,
    revisions: 2,
    images: ["/gig-1.svg", "/gig-5.svg"],
  },
  {
    seller: "arjun@fiverr.test",
    title: "I will build a responsive React landing page",
    description:
      "I will turn your Figma design or brief into a fast, accessible, fully responsive landing page using React, TypeScript, and Tailwind. Includes semantic markup, basic animation, and deployment guidance.",
    category: "Programming & Tech",
    tags: ["react", "landing page", "frontend"],
    price: 220,
    deliveryDays: 7,
    revisions: 2,
    images: ["/gig-2.svg"],
  },
  {
    seller: "arjun@fiverr.test",
    title: "I will develop a full-stack Node.js web application",
    description:
      "From database schema to deployed API, I build production-ready web applications with Node.js, MongoDB, and a modern frontend. Ideal for MVPs, internal tools, and customer portals.",
    category: "Programming & Tech",
    tags: ["node.js", "mongodb", "full stack"],
    price: 650,
    deliveryDays: 14,
    revisions: 2,
    images: ["/gig-2.svg"],
  },
  {
    seller: "elena@fiverr.test",
    title: "I will write compelling website copy for your startup",
    description:
      "Clear, benefit-led copy for your homepage, features, about, and pricing pages. I research your audience and competitors first, then deliver copy that sounds like your brand and drives action.",
    category: "Writing & Translation",
    tags: ["copywriting", "website copy", "saas"],
    price: 95,
    deliveryDays: 4,
    revisions: 2,
    images: ["/gig-3.svg"],
  },
  {
    seller: "elena@fiverr.test",
    title: "I will craft an email sequence that converts",
    description:
      "A complete onboarding or nurture sequence with subject lines, preheaders, and segmentation notes. Written in your voice and optimized for both clarity and conversions.",
    category: "Digital Marketing",
    tags: ["email marketing", "copywriting", "conversion"],
    price: 120,
    deliveryDays: 5,
    revisions: 3,
    images: ["/gig-3.svg", "/gig-6.svg"],
  },
  {
    seller: "sam@fiverr.test",
    title: "I will edit and polish your promotional video",
    description:
      "Send me your raw footage and I will deliver a tight, well-paced edit with clean audio, color correction, captions, and subtle sound design. Great for product launches and social campaigns.",
    category: "Video & Animation",
    tags: ["video editing", "promo", "captions"],
    price: 130,
    deliveryDays: 3,
    revisions: 2,
    images: ["/gig-4.svg"],
  },
  {
    seller: "sam@fiverr.test",
    title: "I will create a short explainer animation",
    description:
      "A 60 to 90 second animated explainer with custom motion graphics, voice-over syncing, and a script pass. Perfect for product pages and investor decks.",
    category: "Video & Animation",
    tags: ["animation", "explainer", "motion graphics"],
    price: 260,
    deliveryDays: 6,
    revisions: 2,
    images: ["/gig-4.svg"],
  },
  {
    seller: "noah@fiverr.test",
    title: "I will audit and improve your website SEO",
    description:
      "A detailed technical and on-page SEO audit with a prioritized action plan. You will get findings, screenshots, keyword opportunities, and a 30-day implementation roadmap.",
    category: "Digital Marketing",
    tags: ["seo", "audit", "growth"],
    price: 110,
    deliveryDays: 5,
    revisions: 1,
    images: ["/gig-6.svg"],
  },
  {
    seller: "noah@fiverr.test",
    title: "I will prepare an investor-ready pitch deck",
    description:
      "A concise, visually clean pitch deck that tells your story clearly: problem, solution, market, traction, business model, and ask. Includes a editable source file.",
    category: "Business",
    tags: ["pitch deck", "presentation", "startup"],
    price: 200,
    deliveryDays: 6,
    revisions: 2,
    images: ["/gig-5.svg"],
  },
  {
    seller: "priya@fiverr.test",
    title: "I will illustrate a custom icon set for your product",
    description:
      "A cohesive set of up to 20 hand-crafted SVG icons in a consistent style, with outlined and filled variants and a ready-to-use Figma library.",
    category: "Graphics & Design",
    tags: ["icons", "illustration", "figma"],
    price: 70,
    deliveryDays: 4,
    revisions: 3,
    images: ["/gig-5.svg"],
  },
  {
    seller: "seller@fiverr.test",
    title: "I will build a custom Shopify storefront",
    description:
      "A complete Shopify store tailored to your brand: theme customization, product pages, collections, navigation, apps setup, and a mobile-first checkout experience.",
    category: "Programming & Tech",
    tags: ["shopify", "ecommerce", "storefront"],
    price: 480,
    deliveryDays: 12,
    revisions: 3,
    images: ["/gig-2.svg", "/gig-1.svg"],
  },
  {
    seller: "seller@fiverr.test",
    title: "I will create a polished WordPress business site",
    description:
      "A fast, secure WordPress website with a custom look, essential pages, contact forms, analytics, and basic on-page SEO. Built with a lightweight page builder for easy edits.",
    category: "Programming & Tech",
    tags: ["wordpress", "website", "business"],
    price: 320,
    deliveryDays: 10,
    revisions: 2,
    images: ["/gig-2.svg"],
  },
  {
    seller: "elena@fiverr.test",
    title: "I will design a personalized travel itinerary",
    description:
      "A day-by-day itinerary built around your interests, budget, and pace, including neighborhood tips, booking links, and a shareable travel document.",
    category: "Lifestyle",
    tags: ["travel", "itinerary", "planning"],
    price: 60,
    deliveryDays: 4,
    revisions: 2,
    images: ["/gig-6.svg"],
  },
];

const priceFor = (price, tier) =>
  tier === "standard" ? Math.round(price * 1.8) : tier === "premium" ? Math.round(price * 3) : price;
const orderDefs = [
  { buyer: "buyer@fiverr.test", seller: "maya@fiverr.test", gig: 0, tier: "premium", status: "completed", days: 18, requirements: "Early-stage fintech brand. Want something modern but warm." },
  { buyer: "buyer@fiverr.test", seller: "arjun@fiverr.test", gig: 2, tier: "standard", status: "in_progress", days: 12, requirements: "Figma link shared. Need analytics and a blog section." },
  { buyer: "buyer@fiverr.test", seller: "elena@fiverr.test", gig: 4, tier: "basic", status: "completed", days: 16, requirements: "SaaS onboarding product, friendly but credible tone." },
  { buyer: "buyer@fiverr.test", seller: "sam@fiverr.test", gig: 6, tier: "basic", status: "pending", days: 8, requirements: "Three raw clips, need a 60s cut with captions." },
  { buyer: "buyer@fiverr.test", seller: "seller@fiverr.test", gig: 11, tier: "premium", status: "completed", days: 40, requirements: "Fashion store, 40 products, need collections and search." },
  { buyer: "buyer@fiverr.test", seller: "noah@fiverr.test", gig: 9, tier: "standard", status: "cancelled", days: 20, requirements: "Pitch deck for a seed round, 12 slides." },
  { buyer: "maya@fiverr.test", seller: "arjun@fiverr.test", gig: 3, tier: "basic", status: "in_progress", days: 30, requirements: "Internal client portal prototype with auth and a dashboard." },
  { buyer: "arjun@fiverr.test", seller: "maya@fiverr.test", gig: 1, tier: "standard", status: "completed", days: 25, requirements: "Brand guidelines for my freelance practice." },
  { buyer: "priya@fiverr.test", seller: "sam@fiverr.test", gig: 7, tier: "basic", status: "completed", days: 22, requirements: "Explainer for a mobile illustration app." },
  { buyer: "seller@fiverr.test", seller: "elena@fiverr.test", gig: 5, tier: "standard", status: "completed", days: 19, requirements: "Five-email welcome sequence for a web design studio." },
  { buyer: "noah@fiverr.test", seller: "priya@fiverr.test", gig: 10, tier: "basic", status: "in_progress", days: 14, requirements: "Icons for a marketing analytics dashboard." },
  { buyer: "elena@fiverr.test", seller: "seller@fiverr.test", gig: 12, tier: "basic", status: "pending", days: 26, requirements: "Simple portfolio site with a blog and contact form." },
  { buyer: "sam@fiverr.test", seller: "noah@fiverr.test", gig: 8, tier: "basic", status: "completed", days: 21, requirements: "Audit my personal site and suggest quick wins." },
  { buyer: "maya@fiverr.test", seller: "elena@fiverr.test", gig: 13, tier: "basic", status: "completed", days: 12, requirements: "Four days in Lisbon with food and design stops." },
];

const reviewDefs = [
  { order: 0, rating: 5, comment: "Maya understood the brief immediately and delivered a brand that feels exactly right. The mini guide was a lovely bonus." },
  { order: 2, rating: 5, comment: "Excellent copy. Our signup page reads so much clearer now and the tone is spot on." },
  { order: 4, rating: 5, comment: "The storefront looks fantastic and loads quickly. Communication was clear throughout the whole project." },
  { order: 7, rating: 4, comment: "Very thorough brand guideline. Would have liked one more font option, but the final result is great." },
  { order: 8, rating: 5, comment: "The animation was polished and delivered ahead of schedule. Highly recommend Sam." },
  { order: 9, rating: 5, comment: "Elena wrote emails that sound like us and already improved our open rates." },
  { order: 12, rating: 4, comment: "Practical SEO advice without the jargon. The 30-day roadmap made it easy to execute." },
  { order: 13, rating: 5, comment: "A genuinely useful itinerary. Every recommendation was thoughtful and well organized." },
];

const favoriteDefs = [
  ["buyer@fiverr.test", 1],
  ["buyer@fiverr.test", 3],
  ["buyer@fiverr.test", 7],
  ["buyer@fiverr.test", 10],
  ["maya@fiverr.test", 2],
  ["arjun@fiverr.test", 10],
  ["priya@fiverr.test", 0],
  ["seller@fiverr.test", 5],
];

const round = (value) => Math.round(value * 10) / 10;

async function main() {
  await mongoose.connect(URI);

  await Promise.all([
    User.createIndexes(),
    Gig.createIndexes(),
    Order.createIndexes(),
    Review.createIndexes(),
    Favorite.createIndexes(),
  ]);

  await Promise.all([
    Review.deleteMany({}),
    Favorite.deleteMany({}),
    Order.deleteMany({}),
    Gig.deleteMany({}),
    User.deleteMany({}),
  ]);

  const password = await bcrypt.hash("password123", 12);
  const users = await User.create(people.map((person) => ({ ...person, password })));
  const userBy = (email) => users.find((user) => user.email === email);

  const gigs = await Gig.create(
    gigDefs.map((gig) => ({
      ...gig,
      seller: userBy(gig.seller)._id,
      tags: gig.tags,
    })),
  );

  const orders = await Order.create(
    orderDefs.map((order) => ({
      buyer: userBy(order.buyer)._id,
      seller: userBy(order.seller)._id,
      gig: gigs[order.gig]._id,
      tier: order.tier,
      price: priceFor(gigs[order.gig].price, order.tier),
      status: order.status,
      requirements: order.requirements,
      dueDate: new Date(Date.now() + order.days * 24 * 60 * 60 * 1000),
    })),
  );

  const reviews = await Review.create(
    reviewDefs.map((review) => {
      const order = orders[review.order];
      return {
        order: order._id,
        gig: order.gig,
        buyer: order.buyer,
        seller: order.seller,
        rating: review.rating,
        comment: review.comment,
      };
    }),
  );

  await Favorite.create(
    favoriteDefs.map(([email, gigIndex]) => ({
      user: userBy(email)._id,
      gig: gigs[gigIndex]._id,
    })),
  );

  for (const gig of gigs) {
    const count = await Order.countDocuments({ gig: gig._id });
    const reviewStats = await Review.aggregate([
      { $match: { gig: gig._id } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    await Gig.updateOne(
      { _id: gig._id },
      {
        $set: {
          ordersCount: count,
          ratingAvg: round(reviewStats[0]?.avg ?? 0),
          reviewsCount: reviewStats[0]?.count ?? 0,
        },
      },
    );
  }

  for (const user of users) {
    const completed = await Order.countDocuments({ seller: user._id, status: "completed" });
    const reviewStats = await Review.aggregate([
      { $match: { seller: user._id } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          completedOrders: completed,
          ratingAvg: round(reviewStats[0]?.avg ?? 0),
          reviewsCount: reviewStats[0]?.count ?? 0,
        },
      },
    );
  }

  console.log(
    `Seeded ${users.length} users, ${gigs.length} gigs, ${orders.length} orders, ${reviews.length} reviews, ${favoriteDefs.length} favorites.`,
  );
  console.log("Demo logins (password123): seller@fiverr.test, buyer@fiverr.test, maya@fiverr.test, arjun@fiverr.test");
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
