import tuningImage from "@/assets/service-tuning.jpg";
import maintenanceImage from "@/assets/service-maintenance.jpg";
import diagnosticsImage from "@/assets/service-diagnostics.jpg";
import brakesImage from "@/assets/service-brakes.jpg";

export interface Service {
  id: string;
  title: string;
  tagline: string;
  description: string;
  points: string[];
  image: string;
  imageAlt: string;
}

export const services: Service[] = [
  {
    id: "tuning",
    title: "Performance Tuning",
    tagline: "Dyno-proven ECU & TCU calibration for Audi, Porsche, and VW Group platforms.",
    description:
      "From a Stage 1 daily driver to a full bolt-on Stage 2+ build, every calibration we load is verified on our in-house AWD dynamometer and reviewed against real datalogs. No canned files, no guesswork — just measured, repeatable power.",
    points: [
      "Stage 1 / 2 / 2+ ECU & TCU tunes",
      "In-house AWD dynamometer verification",
      "Datalog review & revision support",
      "Launch control, flex-fuel & burble options",
    ],
    image: tuningImage,
    imageAlt: "Grey German performance sedan on an in-house dynamometer with tuning software on a laptop",
  },
  {
    id: "maintenance",
    title: "Factory-Scheduled Maintenance",
    tagline: "OEM parts, factory intervals, and a digital record for every visit.",
    description:
      "We follow the factory maintenance schedule for your exact VIN — oil services, DSG and PDK fluid changes, inspections, and resets — using OEM or better parts. Your service history stays documented, stamped, and warranty-friendly.",
    points: [
      "Oil & filter service with approved-spec oil",
      "DSG / S tronic / PDK fluid service",
      "Brake fluid flushes & inspections",
      "Service indicator resets & digital records",
    ],
    image: maintenanceImage,
    imageAlt: "Technician performing scheduled maintenance on a silver German sports car engine bay",
  },
  {
    id: "diagnostics",
    title: "Diagnostics, Coding & Electrical",
    tagline: "Dealer-level scan tools and the experience to read what they say.",
    description:
      "A warning light is the start of the conversation, not the end. We run full-system scans with dealer-level tooling, trace electrical faults to the wire, and handle the coding and adaptations modern German cars demand after every repair.",
    points: [
      "Full-system scans on all modules",
      "Module coding, adaptations & retrofits",
      "Electrical fault tracing & repair",
      "Battery registration & key services",
    ],
    image: diagnosticsImage,
    imageAlt: "Diagnostic tablet scanning the systems of a modern German luxury car",
  },
  {
    id: "chassis",
    title: "Brakes, Suspension & Alignment",
    tagline: "From big-brake installs to motorsport alignments, corner by corner.",
    description:
      "Power is nothing if the car won't stop or turn. We install and bed big-brake kits, set up coilovers and air ride, corner-balance, and align to street or track specs — then torque-mark everything so you know it's done right.",
    points: [
      "Big-brake kits, pads, lines & fluid",
      "Coilover & air suspension installs",
      "Corner balancing & ride-height setup",
      "Street & track alignment specs",
    ],
    image: brakesImage,
    imageAlt: "Technician torquing a wheel over a red performance brake caliper and drilled disc",
  },
];

export const alsoInShop = [
  "Pre-purchase inspections",
  "Track-day prep & tech inspection",
  "Tire mounting & road-force balancing",
  "Detailing & paint correction",
  "Software updates & recalls",
  "Retrofit coding (CarPlay, lighting, gauges)",
];
