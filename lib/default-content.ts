// The starting text of the website (from the CV). Once something is saved in /admin,
// the saved version is used instead of this file.

export type Job = { title: string; company: string; location: string; period: string; points: string[] };

export type Media = { kind: "photo" | "video" | "youtube"; src: string; caption: string };
export type Place = { name: string; note: string; media: Media[] };

export type Post = {
  slug: string; // the last part of the post's web address; set when first saved
  title: string;
  date: string; // YYYY-MM-DD
  excerpt: string;
  cover: string;
  body: string;
  published: boolean;
};

export const defaultContent = {
  profile: {
    name: "Shasika Perera",
    initials: "SP",
    role: "Warehouse & Inventory Manager",
    focus: "Procurement & Supply Chain Management",
    company: "Hyundai Packaging (Cambodia) II Co., Ltd.",
    location: "Phnom Penh, Cambodia",
    nationality: "Sri Lankan",
    email: "shasika.sasanka45@gmail.com",
    whatsapp: "+855 11 877 410", // with country code; empty = no button
    linkedin: "https://www.linkedin.com/in/shasika-perera-954766227",
    photo: "/shasika-perera.jpg",
    tagline:
      "Warehouse and inventory manager with 4+ years in the packaging industry, keeping stock accurate, production supplied and waste low.",
  },
  about: {
    heading: "Accurate stock, steady production",
    paragraphs: [
      "I manage warehouse operations and inventory control at Hyundai Packaging (Cambodia) II in Phnom Penh. My work covers the full flow of materials: receiving local and overseas shipments, controlling stock, supplying the production lines and inspecting quality before dispatch.",
      "I keep inventory accuracy above 95% through cycle counting and perpetual inventory systems, and use FIFO rotation and ABC analysis to keep stock levels right. As a certified Lean Six Sigma Green Belt, I apply DMAIC to reduce waste and improve how the operation runs.",
      "I have supported FSC and ISO compliance with zero major non-conformances across all audit cycles. I am also a certified forklift operator for clamp and standard trucks (3.5T and 2.5T).",
      "Before Cambodia I worked in Sri Lanka in retail stock control and hospitality, where I looked after guests from more than 20 nationalities. That experience still helps me lead teams in a multinational workplace. I am now studying for a Pearson BTEC Level 5 HND in Procurement & Supply Chain Management.",
    ],
  },
  stats: [
    { value: "95%+", label: "Inventory accuracy" },
    { value: "<2%", label: "Production defect rate" },
    { value: "0", label: "Major audit non-conformances" },
    { value: "4+", label: "Years in packaging" },
  ],
  experience: [
    {
      title: "Warehouse & Inventory Manager",
      company: "Hyundai Packaging (Cambodia) II Co., Ltd.",
      location: "Phnom Penh, Cambodia",
      period: "Dec 2021 – Present",
      points: [
        "Manage end-to-end warehouse operations and inventory control, keeping accuracy above 95% through cycle counting and perpetual inventory systems.",
        "Supervise daily production line operations across 2 shifts, meeting monthly output targets with a defect rate below 2%.",
        "Introduced FIFO stock rotation and ABC analysis, reducing material expiry risk and optimising stock levels across all raw materials.",
        "Coordinate material flow between warehouse and production to minimise downtime caused by stock shortages.",
        "Run monthly stock audits and raw material cycle counts, reporting to management to support procurement and demand forecasting.",
        "Oversee quality inspection of incoming paper rolls and packaging boxes against customer specifications.",
        "Manage receiving of local and overseas shipments, and advise procurement on reorder points, lead times and safety stock.",
        "Monitor production costs and find savings through waste control and lean process improvement.",
        "Improved scrap paper handling and recycling, reducing material waste.",
        "Prepare compliance documentation for internal and external audits, with zero major non-conformances across all cycles.",
        "Train and supervise warehouse and production staff on SOPs, safety and inventory best practice.",
      ],
    },
    {
      title: "Stock Controller",
      company: "Softlogic Max Malabe",
      location: "Sri Lanka",
      period: "Aug 2021 – Dec 2021",
      points: [
        "Managed stock control, ordering and inventory monitoring for a leading electronics and furniture retailer.",
        "Delivered product knowledge and customer service training, and completed in-house certification in customer handling and product management.",
      ],
    },
    {
      title: "Front Office Executive",
      company: "Island Hostel Colombo / Mount Lavinia",
      location: "Sri Lanka",
      period: "Dec 2018 – Oct 2020",
      points: [
        "Managed the front desk for guests from 20+ nationalities, including reservations, payments and room allocation in CloudBeds.",
        "Supervised and coordinated security, housekeeping and maintenance staff.",
        "Planned and arranged travel across Sri Lanka for foreign guests.",
        "Handled cash, daily revenue reconciliation and end-of-day financial reporting.",
        "Resolved guest complaints professionally, maintaining high satisfaction ratings and repeat bookings.",
        "Coordinated maintenance requests and housekeeping schedules to keep rooms ready.",
        "Managed online and walk-in reservations and kept availability up to date across booking platforms.",
      ],
    },
    {
      title: "Data Entry Clerk",
      company: "Global Solution System",
      location: "Sri Lanka",
      period: "Aug 2016 – May 2017",
      points: ["Entered and managed operational company data, maintaining high data integrity standards."],
    },
  ] satisfies Job[],
  education: [
    {
      title: "Pearson BTEC Level 5 HND in Procurement & Supply Chain Management",
      school: "HRMI, Sri Lanka",
      period: "In progress · Expected mid 2028",
      detail:
        "Key modules: Business Environment, Leadership & Management, Procurement & Supply Chain, Operations Management, Global Business.",
    },
    {
      title: "G.C.E. Advanced Level, Science Stream",
      school: "Lumbini College, Colombo 05, Sri Lanka",
      period: "2016",
      detail: "Combined Mathematics (B), Physics (S), Chemistry (S), General English (C).",
    },
  ],
  certifications: [
    { title: "Lean Six Sigma Green Belt", detail: "Process improvement, waste reduction and DMAIC methodology" },
    { title: "Forklift Operation", detail: "Clamp & standard (3.5T & 2.5T)" },
    { title: "Customer Handling & Product Knowledge", detail: "In-house certification, Softlogic Max" },
    { title: "Thai Language Course", detail: "Elementary level" },
  ],
  skillGroups: [
    { name: "Warehouse Operations", skills: ["Warehouse Management", "Inventory Control", "Stock Control", "Order Fulfilment", "Shipping & Receiving", "Material Handling"] },
    { name: "Inventory Techniques", skills: ["FIFO", "Cycle Counting", "ABC Analysis", "Safety Stock Management", "Demand Forecasting", "Perpetual Inventory Systems"] },
    { name: "Supply Chain", skills: ["Procurement", "Supply Chain Coordination", "Vendor Management", "Lead Time Management", "Shipment Coordination", "Reorder Point Management"] },
    { name: "Quality & Compliance", skills: ["Quality Control", "Quality Assurance", "ISO Compliance", "FSC Audit Compliance", "SOPs", "Audit Preparation", "Regulatory Compliance", "Continuous Improvement"] },
    { name: "Production", skills: ["Production Line Supervision", "Production Scheduling", "Capacity Planning", "Lean Six Sigma", "Process Improvement", "Waste Reduction", "DMAIC"] },
    { name: "Systems & Tools", skills: ["WMS", "Winbox", "MS Excel (Pivot Tables, VLOOKUP)", "MS Office", "CloudBeds", "RFID & Barcode Tracking"] },
    { name: "Leadership", skills: ["Team Leadership", "Staff Training & Development", "Cross-functional Collaboration", "Performance Management", "Shift Supervision"] },
  ],
  languages: [
    { name: "Sinhala", level: "Native" },
    { name: "English", level: "Professional" },
    { name: "Khmer", level: "Basic" },
    { name: "Thai", level: "Elementary" },
  ],
  travel: [
    { name: "Cambodia", note: "Where I live and work now, in Phnom Penh.", media: [] },
    { name: "Sri Lanka", note: "Home, and where I spent two years planning trips for hostel guests.", media: [] },
  ] as Place[],
  posts: [] as Post[],
  contact: {
    heading: "Let's talk",
    text: "For roles, projects or questions about warehouse, inventory and supply chain work, send me a message.",
  },
};

export type SiteContent = typeof defaultContent;
