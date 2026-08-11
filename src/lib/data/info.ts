export interface InfoEntry {
  term: string;
  detail: string;
}

export interface InfoCategory {
  id: string;
  title: string;
  blurb: string;
  entries: InfoEntry[];
}

export const infoCategories: InfoCategory[] = [
  {
    id: "maintenance-schedules",
    title: "Maintenance Schedules",
    blurb:
      "The intervals we actually recommend for German performance cars — in a few cases, shorter than the factory book.",
    entries: [
      {
        term: "Engine oil & filter",
        detail:
          "Every 7,500 mi or 12 months on tuned cars (10,000 mi stock). VW 502 00 / 504 00 or Porsche A40 approved oil only.",
      },
      {
        term: "DSG / S tronic fluid",
        detail:
          "Every 40,000 mi, filter included. The \"lifetime fill\" idea is how mechatronic units die early.",
      },
      {
        term: "PDK fluid & clutch fluid",
        detail:
          "Every 60,000 mi or 6 years. Sooner on cars that see track time or frequent launches.",
      },
      {
        term: "Spark plugs",
        detail:
          "Every 40,000 mi stock, 30,000 mi on Stage 1+. One heat range colder on tuned cars.",
      },
      {
        term: "Brake fluid",
        detail:
          "Every 2 years regardless of mileage. DOT 4 LV on the street; RBF 600 or SRF for track use.",
      },
      {
        term: "Haldex / sport diff",
        detail:
          "Haldex fluid and filter every 30,000 mi. quattro sport differential fluid every 40,000 mi.",
      },
    ],
  },
  {
    id: "common-issues",
    title: "Common Issues by Platform",
    blurb:
      "What actually breaks on the cars we see every week — and the early symptoms worth catching.",
    entries: [
      {
        term: "EA888 (2.0 TSI / TFSI)",
        detail:
          "Water pump and thermostat housing leaks are the classic. Watch for coolant loss and pink residue near the firewall.",
      },
      {
        term: "EA855 (2.5 TFSI — RS3 / TT RS)",
        detail:
          "Carbon buildup on intake valves and occasional injector wear. Walnut blasting around 60k keeps it breathing.",
      },
      {
        term: "4.0 TFSI (RS6 / RS7)",
        detail:
          "Turbo oil feed screens clog when oil changes are skipped, and turbo failure follows. Service history is everything.",
      },
      {
        term: "PDK mechatronics",
        detail:
          "Harsh engagement or gear-selection faults usually trace to the mechatronic unit. Caught early, a fluid service can save it.",
      },
      {
        term: "Air suspension",
        detail:
          "Leaking struts and tired compressors on C7/C8, Cayenne, and Macan. Replace struts in pairs and recalibrate after.",
      },
      {
        term: "Electronics & MMI",
        detail:
          "Battery registration after replacement is mandatory. Most \"electrical gremlins\" are simply a tired battery.",
      },
    ],
  },
  {
    id: "tuning-stages",
    title: "Tuning Stages Explained",
    blurb:
      "What the stage labels actually mean in hardware, software, and supporting mods.",
    entries: [
      {
        term: "Stage 1",
        detail:
          "Software only on stock hardware. Typically +60–100 hp on turbo cars. Safe on a healthy engine with quality fuel.",
      },
      {
        term: "Stage 2",
        detail:
          "Adds a downpipe and usually an intercooler and intake. A TCU tune becomes mandatory on DSG/PDK cars to hold the torque.",
      },
      {
        term: "Stage 2+",
        detail:
          "Auxiliary fueling, upgraded turbo inlet, sometimes a hybrid turbo. Datalogging stops being optional here.",
      },
      {
        term: "Stage 3",
        detail:
          "Full turbo swap and built-engine territory. We map these on the dyno over multiple sessions, not one pull.",
      },
      {
        term: "\"Dyno-proven\"",
        detail:
          "Every tune we ship is verified on our AWD dyno with wideband and knock monitoring — not a file pulled from a forum.",
      },
    ],
  },
  {
    id: "fluids-specs",
    title: "Fluids & Specs",
    blurb: "The numbers and approvals worth keeping in your glovebox.",
    entries: [
      {
        term: "Engine oil specs",
        detail:
          "VW 502 00 / 504 00 for most Audi/VW; Porsche A40 (C30 on newer models). RS cars: 0W-40 or 5W-40 full synthetic.",
      },
      {
        term: "Coolant",
        detail:
          "G12evo / G13 (purple). Never mix with green or orange coolant — it gels and blocks the heater core.",
      },
      {
        term: "Gear & diff oil",
        detail:
          "75W-90 GL-4/GL-5 per application. DSG/PDK use specific DCTF fluids — never substitute ATF.",
      },
      {
        term: "Wheel bolt torque",
        detail:
          "140 Nm (103 lb-ft) on most Audi and Porsche. Re-torque after 50 mi on any fresh install.",
      },
      {
        term: "Brake fluid",
        detail:
          "DOT 4 LV for street. Motul RBF 600 or Castrol SRF for track. Flush yearly if the car sees a circuit.",
      },
    ],
  },
  {
    id: "buying-guide",
    title: "Buying a Used Euro Performance Car",
    blurb:
      "How to not inherit someone else's deferred maintenance. What we check on every pre-purchase inspection.",
    entries: [
      {
        term: "Service records first",
        detail:
          "No records, no deal — especially on 4.0 TFSI and PDK cars. A folder of receipts is worth thousands.",
      },
      {
        term: "Gearbox service proof",
        detail:
          "Ask for DSG/PDK service specifically. \"Dealer maintained\" often means oil changes and nothing else.",
      },
      {
        term: "Porsche DME over-rev report",
        detail:
          "We pull the DME report on every Porsche PPI. Range 4–6 over-revs tell you exactly how it was driven.",
      },
      {
        term: "Carbon buildup check",
        detail:
          "On direct-injection engines, a borescope inspection shows valve condition in minutes.",
      },
      {
        term: "Pre-purchase inspection",
        detail:
          "Our PPI covers compression/leakdown, a full module scan, suspension, and a road test. Book it before you wire money.",
      },
    ],
  },
];
