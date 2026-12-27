// Ty's Small Engine Repair
// 100 Additional Mechanical Fault Cases

(() => {
  "use strict";

  const equipmentFaults = {
    "Push mower": [
      "Blocked fuel cap vent",
      "Sticking automatic choke",
      "Damaged primer bulb",
      "Oil-soaked air filter",
      "Loose ignition ground wire",
      "Worn recoil starter pawls",
      "Bent mower blade",
      "Damaged blade adapter",
      "Restricted exhaust muffler",
      "Disconnected governor linkage"
    ],

    "Riding mower": [
      "Corroded battery terminal",
      "Failed starter solenoid",
      "Faulty seat safety switch",
      "Failed PTO switch",
      "Seized deck spindle bearing",
      "Failed deck idler pulley",
      "Uneven tire pressures",
      "Clogged deck discharge",
      "Damaged transmission cooling fan",
      "Sticking parking brake linkage"
    ],

    "String trimmer": [
      "Cracked fuel pickup line",
      "Stiff carburetor metering diaphragm",
      "Disconnected throttle cable",
      "Broken clutch spring",
      "Trimmer line fused inside spool",
      "Insufficient gearbox lubricant",
      "Shorted ignition stop switch",
      "Worn recoil starter pawl",
      "Leaking primer check valve",
      "Worn drive shaft coupling"
    ],

    "Chainsaw": [
      "Excessive chain tension",
      "Pinched guide bar rails",
      "Worn drive sprocket",
      "Seized clutch drum bearing",
      "Stripped oil pump drive gear",
      "Incorrect chain depth gauges",
      "Dull chain cutters",
      "Leaking fuel impulse hose",
      "Leaking decompression valve",
      "Sawdust-blocked air filter"
    ],

    "Generator": [
      "Loose spark plug boot",
      "Failed voltage regulator",
      "Worn alternator brushes",
      "Open stator winding",
      "Open rotor field winding",
      "Tripped GFCI outlet",
      "Closed fuel shutoff valve",
      "Stuck choke linkage",
      "Faulty inverter module",
      "Detached governor spring"
    ],

    "Pressure washer": [
      "Clogged inlet strainer",
      "Blocked spray nozzle",
      "Collapsed high-pressure hose",
      "Leaking thermal relief valve",
      "Sticking pump inlet valve",
      "Worn pump discharge valve",
      "Contaminated pump oil",
      "Stuck chemical injector valve",
      "Worn unloader bypass seat",
      "Insufficient inlet water supply"
    ],

    "Go-kart": [
      "Broken throttle return spring",
      "Worn brake pads",
      "Sheared rear axle key",
      "Seized wheel bearing",
      "Worn clutch drum bearing",
      "Loose drive sprocket bolts",
      "Sticking torque converter pulley",
      "Loose engine mounting bolts",
      "Blocked fuel tank vent",
      "Worn steering tie rod end"
    ],

    "Leaf blower": [
      "Blocked intake screen",
      "Disconnected blower tube",
      "Stretched throttle cable",
      "Hardened carburetor diaphragm",
      "Clogged fuel filter",
      "Blocked spark arrestor",
      "Heat-sensitive ignition failure",
      "Frayed recoil starter rope",
      "Impeller rubbing housing",
      "Leaking fuel tank grommet"
    ],

    "Snow blower": [
      "Worn friction drive wheel",
      "Misadjusted traction cable",
      "Leaking auger gearbox",
      "Broken impeller shear fastener",
      "Seized chute deflector hinge",
      "Unevenly worn skid shoes",
      "Damaged electric starter cord",
      "Water in carburetor fuel bowl",
      "Broken auger belt tensioner spring",
      "Missing wheel axle drive pin"
    ],

    "Garden tiller": [
      "Leaking tine shaft oil seal",
      "Damaged transmission gear teeth",
      "Seized reverse idler pulley",
      "Sheared tine mounting bolt",
      "Incorrect depth stake adjustment",
      "Binding throttle linkage",
      "Stretched wheel drive cable",
      "Worn tine shaft bearing",
      "Low transmission lubricant",
      "Broken clutch return spring"
    ]
  };

  const cases = [];

  Object.entries(equipmentFaults).forEach(
    ([equipment, faults]) => {
          faults.forEach((fault) => {
      cases.push({
        id: cases.length + 1,
        equipment: equipment,
        fault: fault,
        complaint:
          `My ${equipment.toLowerCase()} is having a problem. ` +
          `I think it might involve the ${fault.toLowerCase()}.`,
        clue:
          `Inspect the system associated with ${fault.toLowerCase()} ` +
          `and confirm the problem using the equipment service manual.`
      });
    });
  });

  function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  function initializeGame() {
    const game = document.getElementById("game");

    if (!game) return;

    if (document.getElementById("extra-repair-game")) {
      return;
    }

    const section = document.createElement("section");

    section.id = "extra-repair-game";

    section.style.cssText = `
      background: #102b46;
      color: white;
      padding: 20px;
      margin-top: 25px;
      border: 2px solid #2878c8;
      border-radius: 12px;
    `;

    section.innerHTML = `
      <h2>100 Additional Repair Cases</h2>

      <p id="extra-progress"></p>

      <h3 id="extra-equipment"></h3>

      <p id="extra-complaint"></p>

      <button type="button" id="extra-clue-button">
        Inspect Equipment
      </button>

      <p id="extra-clue"></p>

      <button type="button" id="extra-diagnosis-button">
        Reveal Diagnosis
      </button>

      <div id="extra-diagnosis"></div>

      <button type="button" id="extra-next-button">
        Next Customer
      </button>
    `;

    game.appendChild(section);

    const get = (id) => document.getElementById(id);

    let deck = shuffle(cases);
    let position = 0;
    let currentCase;

    function showCustomer() {
      if (position >= deck.length) {
        deck = shuffle(cases);
        position = 0;
      }

      currentCase = deck[position];
      position++;

      get("extra-progress").textContent =
        `Customer ${position} of ${deck.length}`;

      get("extra-equipment").textContent =
        currentCase.equipment;

      get("extra-complaint").textContent =
        currentCase.complaint;

      get("extra-clue").textContent = "";

      get("extra-diagnosis").replaceChildren();
    }

    get("extra-clue-button").addEventListener(
      "click",
      () => {
        get("extra-clue").textContent =
          currentCase.clue;
      }
    );

    get("extra-diagnosis-button").addEventListener(
      "click",
      () => {
        const area = get("extra-diagnosis");

        area.replaceChildren();

        const heading = document.createElement("h4");

        heading.textContent =
          "Diagnosis: " + currentCase.fault;

        const steps = document.createElement("ol");

        const instructions = [
          "Stop the equipment and prevent accidental starting.",
          "Inspect the suspected component and related systems.",
          "Confirm the fault using the correct service manual.",
          "Repair or replace the defective component with an approved part.",
          "Reassemble safely and verify normal operation."
        ];

        instructions.forEach((instruction) => {
          const item = document.createElement("li");

          item.textContent = instruction;

          steps.appendChild(item);
        });

        area.append(heading, steps);
      }
    );

    get("extra-next-button").addEventListener(
      "click",
      showCustomer
    );

    showCustomer();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initializeGame
    );
  } else {
    initializeGame();
  }
})();
      
    
