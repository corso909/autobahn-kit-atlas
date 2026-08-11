import engineImage from "@/assets/blog-engine.jpg";
import pdkImage from "@/assets/blog-pdk.jpg";
import alignmentImage from "@/assets/blog-alignment.jpg";

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  imageAlt: string;
  content: string[];
}

export const posts: Post[] = [
  {
    slug: "stage-2-rs-done-right",
    title: "Stage 2, Done Right: What Your RS Actually Needs",
    excerpt:
      "Everyone wants Stage 2 numbers. Fewer people plan for the heat, fueling, and drivetrain that come with them. Here's the honest checklist.",
    category: "Tuning",
    date: "July 28, 2026",
    readTime: "6 min read",
    image: engineImage,
    imageAlt: "Turbocharged German performance engine bay with a red engine cover",
    content: [
      "Stage 2 has become the default answer to \"I want more power,\" and for good reason — on most turbocharged VW Group and Porsche platforms, a downpipe, an intercooler, and a matched calibration unlock the power the factory left on the table for emissions and marketing. But the gap between a Stage 2 car that's still rips at 100,000 miles and one that's on its second turbo is almost never the tune itself. It's the supporting work.",
      "Heat is the first enemy. More boost means more exhaust energy, and the factory intercooler — sized for stock power with margin — becomes a heat-soaked bottleneck on a tuned car, especially in summer traffic or back-to-back pulls. An upgraded intercooler isn't a power mod; it's the thing that lets your power mod survive. The same goes for spark plugs one heat range colder and oil that's actually changed on time.",
      "Fueling is the second. On the EA855 five-cylinder and the EA888 four-cylinder, Stage 2 sits right at the edge of what the high-pressure fuel pump wants to deliver at the top of the rev range. A proper calibration respects that ceiling instead of leaning on it. This is why we datalog every tuned car on the road after the dyno session — rail pressure under real load tells the truth that a dyno pull alone can hide.",
      "Then there's the drivetrain. A Stage 2 RS3 is making torque the DSG clutch packs were never shown at the factory, which is why we consider a TCU tune mandatory, not optional — clamping pressure and shift strategy have to scale with the torque model or you're wearing hardware every launch. Engine and transmission mounts, fresh tires, and a brake fluid flush round out the list. None of it is glamorous. All of it is cheaper than the alternative.",
      "Our process is boring by design: baseline dyno and health check first, hardware second, calibration third, verification logs last. If a car comes in with a tired PCV or a boost leak, we fix that before we ever talk about software. Stage 2 done right isn't a file — it's a system. Done this way, it's the best value in European performance.",
    ],
  },
  {
    slug: "pdk-vs-dsg-service-intervals",
    title: "PDK vs. DSG: The Gearbox Services You Can't Skip",
    excerpt:
      "Both are brilliant dual-clutch gearboxes. Both are sold with whispers of \"lifetime fluid.\" Both will present you with a five-figure bill if you believe it.",
    category: "Maintenance",
    date: "July 14, 2026",
    readTime: "5 min read",
    image: pdkImage,
    imageAlt: "Silver German mid-engine sports car driving on a mountain road",
    content: [
      "The DSG (Audi S tronic) and Porsche's PDK are two of the best transmissions ever put in a road car — instant shifts, launch control, and mechanical sympathy when driven hard. What they share under the marketing is a hydraulic control unit, clutch packs bathed in fluid, and a service schedule that owners routinely learn about from a repair estimate instead of a service book.",
      "On the VW Group side, the wet-clutch DSG and S tronic units call for fluid and filter service every 40,000 miles. The fluid doesn't just lubricate — it's the hydraulic medium the mechatronic uses to move everything. Degraded fluid means slow, harsh engagement and debris circulating through a valve body full of tolerances measured in microns. The 40k service is a few hundred dollars. A mechatronic unit is not.",
      "Porsche is more conservative on paper: PDK fluid and clutch fluid changes land around 60,000 miles or six years depending on model. In practice, we shorten that for cars that see track time or frequent launches, because heat cycles are what actually age the fluid. A 718 that does ten track days a year is not on the same clock as one that commutes.",
      "The symptoms of a missed service are subtle at first: a hesitation pulling away from a stop, a clunk on the 2-1 downshift, a \"gearbox fault\" warning that disappears after a restart. By the time it's consistent, the damage is usually done. Caught early — with a fluid service and adaptation reset — many of these boxes recover completely.",
      "Our rule is simple: if you can't document the gearbox service, it's due. When we take in a used RS or a Cayman with a thin service folder, DSG or PDK fluid is the first line item we quote. It's the cheapest insurance in the entire German performance world.",
    ],
  },
  {
    slug: "quattro-alignment-after-coilovers",
    title: "Coilovers On, Alignment Next: Quattro Geometry Explained",
    excerpt:
      "Lowering an all-wheel-drive German car changes more than the stance. Toe, camber, and thrust angle all move — and your tires pay for it if nobody puts them back.",
    category: "Suspension",
    date: "June 30, 2026",
    readTime: "5 min read",
    image: alignmentImage,
    imageAlt: "Black German all-wheel-drive sedan with red coilover suspension on an alignment lift",
    content: [
      "Every week a car rolls in on fresh coilovers with the same story: installed at home or by a buddy, looks perfect, and now the steering wheel is three degrees off and it's chewing the inside edge of a new set of tires. The coilovers aren't the problem. The missing alignment is — and on a quattro or xDrive car, the geometry is less forgiving than you think.",
      "Lowering a car shortens the effective control arm geometry, which adds negative camber and changes toe at both ends. A little negative camber is free grip in a corner; too much, with toe that's drifted out, turns your front tires into a wear experiment. On all-wheel-drive cars there's a second-order effect: uneven rolling diameters and a crooked thrust angle make the center diff or clutch pack work against itself, heat it up, and shorten its life.",
      "A proper post-coilover alignment starts with ride height and corner weights, not the alignment rack. We set the heights to the damper manufacturer's window — too low and you're on the bump stops, which no alignment can fix — then corner-balance so the car sits square. Only then do the numbers on the screen mean anything.",
      "For a street car we typically dial in a touch more negative camber than factory with toe near zero: sharper turn-in, even tire wear, no drama. Track cars get a more aggressive spread, and we write the numbers down so you can go back to street spec in the fall. Either way, the steering wheel ends up straight and the thrust angle ends up at zero — the two things you actually feel.",
      "Budget for the alignment when you budget for the coilovers, and re-check it after the springs settle a few hundred miles later. It's the difference between a car that looks lowered and a car that's actually set up.",
    ],
  },
];

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}
