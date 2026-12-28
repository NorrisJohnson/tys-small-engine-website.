// TY'S SMALL ENGINE REPAIR
// 140-CASE DIAGNOSTIC GAME

(async function () {
  "use strict";

  const game = document.querySelector("#game .game");

  if (!game) {
    console.error("Game container not found.");
    return;
  }

  // Each entry:
  // Fault | Customer complaint | Diagnostic clue

  const equipmentCases = {

    "Lawn Mower": [
      ["Clogged carburetor jet", "It only runs with the choke on.", "The mower sat with gasoline in it all winter."],
      ["Stale gasoline", "It will not start after sitting for months.", "The fuel smells old and the tank was never drained."],
      ["Fouled spark plug", "It sputters and is difficult to start.", "The spark plug is dark and wet."],
      ["Dirty air filter", "It bogs down and blows dark smoke.", "The air filter is packed with grass and dust."],
      ["Sheared flywheel key", "The starter kicks backward when I pull it.", "The blade struck a stump before the problem started."],
      ["Bent crankshaft", "The mower vibrates badly while running.", "It hit a large rock during mowing."],
      ["Bent cutting blade", "The grass is being cut unevenly.", "One end of the blade looks bent."],
      ["Blocked discharge chute", "Grass keeps collecting underneath the mower.", "Wet grass is packed into the discharge opening."],
      ["Low engine oil", "The engine became very hot and started knocking.", "The dipstick shows very little oil."],
      ["Failed ignition coil", "It stops running when hot but restarts cold.", "Spark disappears after the engine warms up."],
      ["Blocked fuel tank vent", "It runs for several minutes and then quits.", "Loosening the gas cap seems to help."],
      ["Sticking carburetor float", "Gasoline leaks from the carburetor.", "Fuel drips from the air-filter housing."],
      ["Worn piston rings", "It burns oil and has very little power.", "Blue smoke continues after the engine warms up."],
      ["Incorrect valve clearance", "It is difficult to start when hot.", "The problem has gradually become worse."],
      ["Loose drive belt", "The engine runs but the mower barely moves.", "The self-propelled drive belt slips."],
      ["Worn wheel drive gear", "One drive wheel stops pulling.", "The wheel makes a clicking noise under load."],
      ["Broken recoil spring", "The starter rope will not retract.", "The rope hangs outside the starter housing."],
      ["Clogged muffler screen", "The engine cannot reach full speed.", "The exhaust screen is covered with carbon."],
      ["Loose blade adapter", "There is a rattling noise beneath the mower.", "The blade mounting hub has movement."],
      ["Damaged safety cable", "The engine stops even while I hold the handle.", "The safety cable feels loose."]
    ],

    "String Trimmer": [
      ["Clogged carburetor screen", "It starts but stalls when I accelerate.", "It has been sitting with old mixed fuel."],
      ["Cracked fuel line", "Gasoline leaks around the fuel tank.", "The fuel hose is brittle and cracked."],
      ["Blocked fuel filter", "It idles but bogs at full throttle.", "The filter inside the tank looks dirty."],
      ["Damaged primer bulb", "The primer will not fill with gasoline.", "The primer bulb is cracked."],
      ["Clogged spark arrestor", "It will not reach full speed.", "Carbon covers the muffler screen."],
      ["Incorrect fuel mixture", "It smokes heavily and lacks power.", "Too much two-stroke oil was added to the gasoline."],
      ["Scored cylinder", "It suddenly lost compression.", "The engine overheated before losing power."],
      ["Damaged clutch", "The trimmer head turns unpredictably.", "There is rattling near the clutch housing."],
      ["Broken drive shaft", "The engine revs but the head will not spin.", "The drive shaft rattles inside the tube."],
      ["Worn gear head", "The cutting head makes a grinding noise.", "The gearbox gets unusually hot."],
      ["Jammed line spool", "The cutting line will not advance.", "The line is tangled inside the spool."],
      ["Failed ignition module", "It loses spark after running a while.", "Spark returns after the engine cools."],
      ["Blocked tank vent", "It runs briefly and then quits.", "Opening the fuel cap helps temporarily."],
      ["Cracked intake boot", "The idle races and cannot be adjusted.", "The rubber intake connector has a split."],
      ["Loose carburetor mounting", "The engine surges at idle.", "The carburetor moves slightly on its mounting."],
      ["Fouled spark plug", "It takes many pulls to start.", "The plug is oily and dark."],
      ["Damaged throttle cable", "The trigger does not increase engine speed.", "The throttle linkage does not move fully."],
      ["Blocked air filter", "It smokes and bogs during acceleration.", "The foam filter is dirty."],
      ["Worn crankshaft seals", "It has a high, unstable idle.", "Carburetor adjustments do not correct the lean condition."],
      ["Damaged stop switch", "The engine will not shut off.", "The stop switch does nothing."]
    ],

    "Chainsaw": [
      ["Pinched guide bar rails", "The chain binds in the guide bar.", "The bar was pinched while cutting a fallen tree."],
      ["Blocked air filter", "The saw loses power after cutting.", "Sawdust covers the air filter."],
      ["Leaking impulse hose", "It starts but dies when I accelerate.", "The small fuel-pump impulse hose is cracked."],
      ["Stripped oil pump gear", "The chain receives no oil.", "The oil pump drive gear has worn teeth."],
      ["Blocked bar oil passage", "The guide bar gets extremely hot.", "Oil is not reaching the bar lubrication hole."],
      ["Dull cutting chain", "It produces sawdust instead of wood chips.", "The chain requires excessive pressure to cut."],
      ["Overtightened chain", "The chain is difficult to move.", "The chain became tight after adjustment."],
      ["Worn clutch bearing", "There is squealing near the chain drive.", "The clutch drum has excessive play."],
      ["Blocked spark arrestor", "The engine idles but will not accelerate.", "The muffler screen is covered with carbon."],
      ["Cracked intake manifold", "The engine races at idle.", "The rubber intake manifold has a split."],
      ["Stale fuel mixture", "It will not start after storage.", "Old two-stroke fuel was left in the tank."],
      ["Blocked fuel filter", "It loses power during long cuts.", "Fuel delivery becomes weak under load."],
      ["Failed ignition coil", "It quits when hot and restarts cold.", "There is no spark immediately after it stalls."],
      ["Scored piston", "The engine suddenly lost compression.", "The saw overheated during operation."],
      ["Damaged chain brake", "The chain brake will not engage.", "The front hand guard moves without normal resistance."],
      ["Broken recoil spring", "The starter rope stays extended.", "The recoil spring no longer retracts the rope."],
      ["Blocked tank vent", "The saw runs briefly and quits.", "Loosening the fuel cap helps."],
      ["Worn drive sprocket", "The chain jumps under load.", "The sprocket teeth are deeply grooved."],
      ["Leaking crankshaft seal", "The engine runs unusually lean.", "The idle remains unstable after carburetor adjustment."],
      ["Leaking decompression valve", "It is difficult to start and hisses.", "The decompression valve does not seal."]
    ],

    "Generator": [
      ["Clogged carburetor pilot jet", "The engine surges without a load.", "It sat with gasoline in the carburetor."],
      ["Tripped circuit breaker", "The engine runs but the outlets have no power.", "The breaker has tripped."],
      ["Failed voltage regulator", "The output voltage fluctuates.", "Lights brighten and dim while engine speed stays steady."],
      ["Worn generator brushes", "The engine runs but produces little voltage.", "The slip-ring brushes are worn."],
      ["Low oil shutdown", "The engine starts and immediately stops.", "The oil warning light comes on."],
      ["Blocked fuel cap vent", "It stops after running fifteen minutes.", "Opening the fuel cap helps it restart."],
      ["Clogged fuel filter", "It bogs when a heavy load is connected.", "Fuel flow from the tank is weak."],
      ["Fouled spark plug", "It misfires and starts poorly.", "The plug is black and wet."],
      ["Sticking choke", "It runs rough and produces black smoke.", "The choke remains partly closed."],
      ["Loose governor linkage", "Engine speed hunts under changing loads.", "The governor spring is loose."],
      ["Electrical overload", "The breaker trips when appliances start.", "Several large appliances are connected."],
      ["Damaged outlet", "One receptacle works intermittently.", "The outlet is loose and discolored."],
      ["Stator winding failure", "The engine runs but produces no electricity.", "The stator winding has abnormal resistance."],
      ["Rotor excitation failure", "The generator produces no output after storage.", "The engine runs normally but output remains zero."],
      ["Blocked cooling fins", "The engine overheats during extended use.", "Dust and leaves cover the cooling shroud."],
      ["Incorrect engine speed", "The electrical frequency is too low.", "The engine runs below its specified speed."],
      ["Weak starting battery", "The electric starter only clicks.", "Battery voltage drops significantly during starting."],
      ["Corroded battery terminal", "The starter works only when I move the cable.", "Corrosion surrounds the battery terminal."],
      ["Failed starter solenoid", "Turning the key makes a click but no crank.", "The battery tests good but the solenoid does not engage."],
      ["Restricted exhaust", "The engine sounds muffled and loses power.", "The exhaust screen is covered with soot."]
    ],

    "Pressure Washer": [
      ["Clogged spray nozzle", "The spray is weak and pulses.", "Grit is blocking the nozzle opening."],
      ["Worn pump seals", "Water leaks underneath the pump.", "Water drips even when the hoses are tight."],
      ["Sticking unloader valve", "Pressure rises and falls unexpectedly.", "The unloader valve does not move smoothly."],
      ["Air entering inlet hose", "The spray sputters constantly.", "The inlet hose connection is loose."],
      ["Blocked inlet screen", "Water pressure falls during use.", "Sediment covers the inlet filter."],
      ["Worn pump check valves", "The pump produces pulsating pressure.", "The pump sounds uneven with steady water supply."],
      ["Leaking thermal relief valve", "Water drips from a small pump valve.", "The machine was left running without spraying."],
      ["Cracked pressure hose", "Water sprays from the hose.", "The high-pressure hose has a visible split."],
      ["Damaged spray gun", "Water flows even when I release the trigger.", "The trigger valve sticks."],
      ["Worn pump packings", "Pressure is low and water leaks near the plungers.", "The leak increases under pressure."],
      ["Insufficient water supply", "The pump chatters and pressure drops.", "The garden hose is kinked."],
      ["Clogged engine carburetor", "The engine only runs with the choke on.", "The washer sat with old gasoline."],
      ["Failed ignition coil", "The engine quits after warming up.", "Spark disappears until the engine cools."],
      ["Low oil shutdown", "The engine starts and stops immediately.", "The low-oil warning activates."],
      ["Broken pump coupling", "The engine runs but the pump makes no pressure.", "There is rattling between the engine and pump."],
      ["Blocked chemical injector", "The washer will not draw detergent.", "The soap hose stays full while spraying."],
      ["Incorrect spray nozzle", "Pressure is much lower than expected.", "A nozzle from a different pressure washer was installed."],
      ["Freeze-damaged pump", "Water leaks from the pump housing.", "The machine was stored outside during freezing weather."],
      ["Loose pump drive belt", "The pump squeals under load.", "The drive belt slips when spraying."],
      ["Blocked bypass passage", "Pressure remains high when the trigger is released.", "The unloader cycles rapidly with the spray gun closed."]
    ],

    "Leaf Blower": [
      ["Broken recoil spring", "The starter rope does not retract.", "The rope stays outside the starter housing."],
      ["Blocked intake screen", "The blower produces weak airflow.", "Leaves cover the fan intake."],
      ["Damaged impeller", "The blower rattles and moves very little air.", "The fan struck gravel."],
      ["Cracked blower tube", "Air escapes before reaching the nozzle.", "The plastic blower tube has a split."],
      ["Blocked fuel filter", "It idles but bogs under throttle.", "The fuel filter is dark and dirty."],
      ["Clogged carburetor jet", "It only runs with the choke partly on.", "The blower sat unused with gasoline."],
      ["Dirty air filter", "It smokes and loses power.", "The filter is covered with dust."],
      ["Clogged muffler screen", "The engine cannot reach normal speed.", "The spark arrestor is covered with soot."],
      ["Leaking fuel line", "Gasoline drips from the housing.", "The fuel hose is cracked."],
      ["Damaged primer bulb", "The primer does not draw gasoline.", "The bulb has a visible split."],
      ["Failed ignition module", "It quits after ten minutes.", "Spark returns after the engine cools."],
      ["Fouled spark plug", "It starts poorly and sputters.", "The spark plug is dark and wet."],
      ["Blocked tank vent", "It runs briefly and then quits.", "Opening the fuel cap helps."],
      ["Loose throttle cable", "The trigger does not increase engine speed.", "The throttle linkage barely moves."],
      ["Worn crankshaft seals", "The engine races at idle.", "Carburetor adjustment does not correct the lean condition."],
      ["Loose flywheel", "It vibrates and makes a tapping noise.", "The problem started after an impact."],
      ["Warped fan housing", "The impeller rubs inside the housing.", "The plastic fan housing is distorted."],
      ["Blocked exhaust port", "The engine loses power and sounds muffled.", "Carbon buildup is visible at the exhaust outlet."],
      ["Damaged stop switch", "The engine will not shut off.", "The stop switch does not respond."],
      ["Incorrect fuel mixture", "It overheats and smells unusual.", "Straight gasoline was used in a two-stroke engine."]
    ],

    "Go-Kart": [
      ["Dirty carburetor", "It starts but stalls when I accelerate.", "The kart sat with gasoline in the tank."],
      ["Worn centrifugal clutch", "The engine revs but the kart barely moves.", "The clutch smells hot after driving."],
      ["Loose drive chain", "The kart jerks during acceleration.", "The drive chain hangs loose."],
      ["Worn sprocket", "The chain skips even after adjustment.", "The sprocket teeth are hooked."],
      ["Sticking throttle cable", "The engine stays revved when I release the pedal.", "The throttle cable does not return smoothly."],
      ["Weak throttle return spring", "The throttle remains partly open.", "The pedal returns slowly."],
      ["Fouled spark plug", "The engine sputters and starts poorly.", "The plug is black and wet."],
      ["Blocked fuel filter", "It bogs during long acceleration.", "Fuel delivery is weak."],
      ["Loose engine mount", "The kart shakes badly under throttle.", "Engine mounting bolts are loose."],
      ["Worn axle bearing", "The rear wheel makes a rumbling noise.", "The axle bearing has excessive play."],
      ["Dragging brake caliper", "The kart feels slow and the brake gets hot.", "The rear wheel is difficult to turn."],
      ["Worn brake pads", "The kart takes longer to stop.", "The brake pads are very thin."],
      ["Low tire pressure", "The kart pulls toward one side.", "One tire has noticeably less air."],
      ["Bent steering tie rod", "The steering wheel is crooked.", "The kart recently struck a curb."],
      ["Damaged kill switch", "The engine will not shut off.", "The stop-switch wires are loose."],
      ["Incorrect valve clearance", "It is difficult to start when hot.", "Compression seems weak after the engine warms up."],
      ["Worn piston rings", "The engine burns oil and loses power.", "Blue exhaust smoke appears during acceleration."],
      ["Failed ignition coil", "The engine cuts out when hot.", "Spark returns after cooling."],
      ["Broken torque converter belt", "The engine revs but the kart will not accelerate.", "The converter belt has split."],
      ["Sticking torque converter sheave", "The kart hesitates and then lurches.", "The drive pulley does not move smoothly."]
    ]
  };

  // Build the complete case library.

  const cases = [];

  Object.entries(equipmentCases).forEach(([equipment, entries]) => {
    entries.forEach(([fault, complaint, clue]) => {
      cases.push({
        id: cases.length + 1,
        equipment,
        fault,
        complaint,
        clue
      });
    });
  });

  if (cases.length !== 140) {
    console.error("Expected 140 cases, found:", cases.length);
    return;
  }

  function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  let deck = shuffle(cases);
  let position = 0;

  let money = 0;
  let reputation = 0;
  let consecutiveWrongAnswers = 0;

  let current = null;
  let diagnosed = false;
  let questionCount = 0;

  const CORRECT_MONEY = 100;
  const CORRECT_REPUTATION = 20;

  const WRONG_MONEY = -50;
  const WRONG_REPUTATION = -10;

  const STREAK_MONEY = -100;
  const STREAK_REPUTATION = -20;

  game.innerHTML = `
    <h2>Small Engine Repair Advisor</h2>

    <p id="case-count"></p>
    <p id="game-money"></p>
    <p id="game-reputation"></p>

    <h3 id="customer-equipment"></h3>
    <p id="customer-complaint"></p>

    <h3>Customer Diagnostic Interview</h3>

    <p>
      Ask the customer questions to identify
      the most likely mechanical problem.
    </p>

    <label for="diagnostic-question">
      Ask the customer a question:
    </label>

    <input
      id="diagnostic-question"
      type="text"
      placeholder="Type your diagnostic question"
    >

    <button id="ask-customer" type="button">
      Ask Customer
    </button>

    <p id="question-count"></p>

    <div id="interview-history"></div>

    <button id="inspect-equipment" type="button">
      Inspect Equipment
    </button>

    <p id="inspection-result"></p>

    <h3>Choose Your Diagnosis</h3>

    <div id="diagnosis-options"></div>

    <p
      id="diagnosis-result"
      style="white-space: pre-line"
    ></p>

    <button id="next-customer" type="button">
      Next Customer
    </button>
  `;

  function get(id) {
    return game.querySelector("#" + id);
  }

  function updateScore() {
    get("game-money").textContent =
      `Money: $${money}`;

    get("game-reputation").textContent =
      `Reputation: ${reputation}`;
  }

  // Equipment-specific customer interview.

  function customerAnswer(question) {
    const q = question.toLowerCase();

    const equipment = current.equipment.toLowerCase();
    const complaint = current.complaint;
    const clue = current.clue;

    if (
      q.includes("what equipment") ||
      q.includes("what machine") ||
      q.includes("what type")
    ) {
      return `It is my ${equipment}.`;
    }

    if (
      q.includes("when") ||
      q.includes("how long") ||
      q.includes("started")
    ) {
      return `I noticed it recently. ${clue}`;
    }

    if (
      q.includes("start") ||
      q.includes("crank") ||
      q.includes("pull")
    ) {
      return (
        `When I try to operate my ${equipment}, ` +
        `${complaint} ${clue}`
      );
    }

    if (
      q.includes("fuel") ||
      q.includes("gas") ||
      q.includes("choke") ||
      q.includes("carburetor")
    ) {
      return (
        `I have not fully checked the fuel system. ` +
        `What I noticed is: ${clue}`
      );
    }

    if (
      q.includes("spark") ||
      q.includes("plug") ||
      q.includes("ignition")
    ) {
      return (
        `I have not tested the ignition system. ` +
        `The main symptom is: ${complaint}`
      );
    }

    if (
      q.includes("idle") ||
      q.includes("throttle") ||
      q.includes("accelerate") ||
      q.includes("power")
    ) {
      return (
        `When operating the ${equipment}, ` +
        `${complaint} ${clue}`
      );
    }

    if (
      q.includes("noise") ||
      q.includes("sound") ||
      q.includes("vibration")
    ) {
      return (
        `The unusual behavior I noticed is: ${complaint}`
      );
    }

    if (
      q.includes("oil") ||
      q.includes("smoke") ||
      q.includes("heat") ||
      q.includes("hot")
    ) {
      return (
        `I noticed this while using my ${equipment}: ${clue}`
      );
    }

    if (
      q.includes("chain") ||
      q.includes("blade") ||
      q.includes("belt") ||
      q.includes("drive")
    ) {
      return (
        `The mechanical symptom is: ${complaint} ${clue}`
      );
    }

    if (
      q.includes("water") ||
      q.includes("pressure") ||
      q.includes("pump") ||
      q.includes("spray")
    ) {
      if (current.equipment === "Pressure Washer") {
        return `${complaint} ${clue}`;
      }

      return (
        `I haven't noticed a water-pressure issue ` +
        `with this ${equipment}. ${complaint}`
      );
    }

    if (
      q.includes("voltage") ||
      q.includes("electric") ||
      q.includes("outlet") ||
      q.includes("breaker")
    ) {
      if (current.equipment === "Generator") {
        return `${complaint} ${clue}`;
      }

      return (
        `I haven't checked electrical output. ` +
        `My complaint is: ${complaint}`
      );
    }

    if (
      q.includes("inspect") ||
      q.includes("check") ||
      q.includes("look") ||
      q.includes("filter")
    ) {
      return (
        `One thing I noticed on my ${equipment} is: ${clue}`
      );
    }

    return (
      `I'm not sure about that specific question, ` +
      `but my ${equipment} has this problem: ` +
      `${complaint} ${clue}`
    );
  }

  function showCustomer() {
    if (position >= deck.length) {
      deck = shuffle(cases);
      position = 0;
    }

    current = deck[position];
    diagnosed = false;
    questionCount = 0;

    get("case-count").textContent =
      `Case ${position + 1} of ${deck.length}`;

    get("customer-equipment").textContent =
      current.equipment;

    get("customer-complaint").textContent =
      `Customer: "${current.complaint}"`;

    get("question-count").textContent =
      "Questions asked: 0";

    get("interview-history").replaceChildren();

    get("inspection-result").textContent = "";
    get("diagnosis-result").textContent = "";
    get("diagnostic-question").value = "";

    get("next-customer").disabled = true;

    updateScore();
    showDiagnosisOptions();
  }

  function showDiagnosisOptions() {
    const options = get("diagnosis-options");

    options.replaceChildren();

    const alternatives = shuffle(
      [...new Set(
        cases
          .filter(c =>
            c.equipment === current.equipment &&
            c.fault !== current.fault
          )
          .map(c => c.fault)
      )]
    ).slice(0, 3);

    const choices = shuffle([
      current.fault,
      ...alternatives
    ]);

    choices.forEach(answer => {
      const button = document.createElement("button");

      button.type = "button";
      button.textContent = answer;

      button.addEventListener("click", () => {
        if (diagnosed) return;

        diagnosed = true;

        if (answer === current.fault) {
          money += CORRECT_MONEY;
          reputation += CORRECT_REPUTATION;

          consecutiveWrongAnswers = 0;

          get("diagnosis-result").textContent =
            "Correct Diagnosis!\n" +
            "Shop Money: +$100\n" +
            "Reputation: +20\n\n" +
            "Fault: " + current.fault + "\n" +
            "Evidence: " + current.clue;
        } else {
          money += WRONG_MONEY;
          reputation += WRONG_REPUTATION;

          consecutiveWrongAnswers++;

          let message =
            "Incorrect Diagnosis!\n" +
            "Shop Money: -$50\n" +
            "Reputation: -10\n\n" +
            "Your Diagnosis: " + answer + "\n" +
            "Correct Diagnosis: " + current.fault +
            "\nEvidence: " + current.clue;

          if (consecutiveWrongAnswers === 3) {
            money += STREAK_MONEY;
            reputation += STREAK_REPUTATION;

            message +=
              "\n\nTHREE CONSECUTIVE MISTAKES!\n" +
              "Additional Shop Loss: -$100\n" +
              "Additional Reputation Loss: -20";
          }

          get("diagnosis-result").textContent = message;
        }

        updateScore();

        options.querySelectorAll("button").forEach(b => {
          b.disabled = true;
        });

        get("next-customer").disabled = false;
      });

      options.appendChild(button);
    });
  }

  // Ask customer.

  get("ask-customer").addEventListener("click", () => {
    const input = get("diagnostic-question");
    const question = input.value.trim();

    if (!question) return;

    const answer = customerAnswer(question);

    questionCount++;

    const history = get("interview-history");

    const mechanicLine = document.createElement("p");
    mechanicLine.textContent = "Mechanic: " + question;

    const customerLine = document.createElement("p");
    customerLine.textContent = "Customer: " + answer;

    history.appendChild(mechanicLine);
    history.appendChild(customerLine);

    get("question-count").textContent =
      `Questions asked: ${questionCount}`;

    input.value = "";
  });

  // Allow Enter to submit a question.

  get("diagnostic-question").addEventListener(
    "keydown",
    event => {
      if (event.key === "Enter") {
        event.preventDefault();
        get("ask-customer").click();
      }
    }
  );

  // Equipment inspection.

  get("inspect-equipment").addEventListener("click", () => {
    get("inspection-result").textContent =
      "Inspection Observation: " +
      current.clue +
      " Further testing is recommended before repair.";
  });

  // Next customer.

  get("next-customer").addEventListener("click", () => {
    if (!diagnosed) return;

    position++;
    showCustomer();
  });

  showCustomer();

})();
