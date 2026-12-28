// Ty's Small Engine Repair
// Unified 140-Case Diagnostic Game
// Improved Customer Diagnostic Interview

(async function () {
  "use strict";

  const game = document.querySelector("#game .game");

  if (!game) {
    console.error("Game container not found.");
    return;
  }

  function extractData(source, variable, opening, closing) {
    const marker = "const " + variable;
    const start = source.indexOf(marker);

    if (start === -1) {
      throw new Error("Missing " + variable);
    }

    const begin = source.indexOf(opening, start);

    if (begin === -1) {
      throw new Error("Invalid data for " + variable);
    }

    let depth = 0;
    let quoted = false;
    let escaped = false;

    for (let i = begin; i < source.length; i++) {
      const char = source[i];

      if (quoted) {
        if (escaped) {
          escaped = false;
        } else if (char === "\\") {
          escaped = true;
        } else if (char === '"') {
          quoted = false;
        }
        continue;
      }

      if (char === '"') {
        quoted = true;
      } else if (char === opening) {
        depth++;
      } else if (char === closing) {
        depth--;

        if (depth === 0) {
          return JSON.parse(source.slice(begin, i + 1));
        }
      }
    }

    throw new Error("Incomplete data in " + variable);
  }

  function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  // Diagnostic profiles provide observable symptoms,
  // not an automatic statement of the broken part.
  // Case-specific customer interviews.
// Each fault has observable symptoms and customer answers.

const caseInterviews = {
  "Restricted carburetor main passage": {
    complaint: "My mower starts, but it dies when I try to speed it up.",
    questions: [
      ["Does it start normally?",
       "It usually starts after a couple of pulls."],
      ["Does it idle?",
       "Yes, it can sit there idling, but it struggles when I speed it up."],
      ["Does using the choke help?",
       "Yes, it runs a little better when I move the choke partway on."],
      ["Did it sit with gasoline?",
       "Yes, I left gas in it while it was sitting for a few months."],
      ["Have you tried fresh gas?",
       "Yes, but it still hesitates when I give it more throttle."]
    ],
    inspection: "Check fuel delivery and carburetor passages for restrictions."
  },

  "Sheared flywheel key": {
    complaint: "My mower hit a stump, and now it kicks back when I pull the starter rope.",
    questions: [
      ["When did the problem start?",
       "Immediately after the blade hit the stump."],
      ["Does the starter rope pull normally?",
       "No, sometimes it jerks backward really hard."],
      ["Did the engine stop suddenly?",
       "Yes, it stopped as soon as the blade hit."],
      ["Does the engine start?",
       "It hasn't started properly since the impact."],
      ["Was there any vibration?",
       "I noticed shaking when I tried starting it afterward."]
    ],
    inspection: "Inspect the flywheel key and check the blade and crankshaft for impact damage."
  },

  "Restricted spark arrestor screen": {
    complaint: "My weed eater starts, but it doesn't have much power when I squeeze the trigger.",
    questions: [
      ["Does it idle normally?",
       "Yes, it sits there idling pretty well."],
      ["What happens at full throttle?",
       "It sounds muffled and won't reach its normal speed."],
      ["Has the problem gotten worse?",
       "Yes, it gradually started losing power."],
      ["Does it smoke?",
       "I've noticed more exhaust smoke than I remember."],
      ["Have you serviced the exhaust?",
       "No, I've never cleaned anything around the muffler."]
    ],
    inspection: "Inspect the spark arrestor screen for carbon buildup."
  }
};
  caseInterviews
  const profiles = [
    {
      match: /fuel cap vent|fuel tank vent/i,
      complaint: "It starts and runs for a while, then begins losing power and stops.",
      start: "Yes, it usually starts again after sitting for a little while.",
      running: "It runs normally at first, then gradually begins acting like it's running out of gas.",
      fuel: "There's fuel in the tank. I haven't checked the cap vent.",
      history: "It seems worse after the machine has been running for several minutes.",
      inspection: "Check for restricted tank venting using the manufacturer's recommended procedure."
    },
    {
      match: /carburetor|metering diaphragm|primer|fuel pickup|fuel filter|fuel impulse|choke|fuel bowl/i,
      complaint: "The engine is difficult to start or doesn't keep running properly.",
      start: "Sometimes it starts after several pulls, but other times it won't.",
      running: "It may hesitate, surge, or stall when I try to use it.",
      fuel: "I haven't checked the fuel system closely.",
      history: "The running problem has been getting more noticeable.",
      inspection: "Check fuel condition, fuel delivery, and carburetor operation."
    },
    {
      match: /spark|ignition|ground wire|stop switch/i,
      complaint: "Sometimes the engine won't start, or it unexpectedly stops running.",
      start: "The engine turns over, but it doesn't always fire.",
      running: "When it does run, it sometimes cuts out without warning.",
      fuel: "I haven't noticed anything unusual about the fuel.",
      history: "The problem is intermittent.",
      inspection: "Inspect ignition connections and test for spark using approved procedures."
    },
    {
      match: /recoil|starter rope|starter pawl|electric starter/i,
      complaint: "I'm having trouble getting the engine to turn over with the starter.",
      start: "The starter doesn't engage or operate the way it used to.",
      running: "Once the engine starts, it seems to run normally.",
      fuel: "I don't think fuel is causing the starting mechanism problem.",
      history: "The starter has been getting harder to use.",
      inspection: "Inspect the starter mechanism for wear, damage, and proper engagement."
    },
    {
      match: /battery|solenoid|seat safety|pto switch/i,
      complaint: "The mower isn't starting or engaging its equipment correctly.",
      start: "Sometimes nothing happens when I turn the key or operate the controls.",
      running: "I haven't noticed a consistent engine-running problem.",
      fuel: "The fuel level seems normal.",
      history: "The electrical or control problem started recently.",
      inspection: "Check the battery, wiring, safety interlocks, and affected control circuit."
    },
    {
      match: /blade|deck|spindle|idler|belt|pulley|auger|impeller|tine/i,
      complaint: "The engine runs, but the working part of the machine isn't operating correctly.",
      start: "The engine starts and runs.",
      running: "The problem becomes noticeable when I engage the equipment.",
      fuel: "The engine seems to be getting fuel normally.",
      history: "I've noticed unusual vibration, noise, or poor operation.",
      inspection: "With the machine safely disabled, inspect the affected drive and working components."
    },
    {
      match: /clutch|transmission|drive shaft|sprocket|axle|friction drive|traction cable/i,
      complaint: "The engine runs, but the machine doesn't move or drive properly.",
      start: "The engine starts normally.",
      running: "The engine responds, but the drive system doesn't transfer power correctly.",
      fuel: "I haven't noticed a fuel problem.",
      history: "The drive problem has become more noticeable during use.",
      inspection: "Inspect the drive engagement system and related mechanical components."
    },
    {
      match: /brake|wheel bearing|tie rod|steering|tire pressure/i,
      complaint: "The machine doesn't handle, roll, or stop the way it should.",
      start: "The engine starts normally.",
      running: "The engine seems fine, but the machine doesn't behave normally.",
      fuel: "I haven't noticed any fuel-related symptoms.",
      history: "The problem is most noticeable when moving or turning.",
      inspection: "Inspect the wheels, steering, brakes, and related hardware."
    },
    {
      match: /voltage regulator|alternator brushes|stator|rotor|gfci|inverter/i,
      complaint: "The generator runs, but the electrical output isn't working correctly.",
      start: "The engine starts and runs.",
      running: "The engine seems to run, but the connected equipment doesn't get reliable power.",
      fuel: "I haven't noticed a fuel problem.",
      history: "The electrical output problem appeared during use.",
      inspection: "Check outlet protection and electrical output using appropriate test equipment and safety procedures."
    },
    {
      match: /inlet|nozzle|pressure|pump|unloader|chemical injector|water supply|hose|thermal relief/i,
      complaint: "The pressure washer isn't spraying or building pressure properly.",
      start: "The engine usually starts.",
      running: "The engine runs, but the water pressure or spray isn't right.",
      fuel: "I haven't noticed a fuel-related problem.",
      history: "The spray performance has become inconsistent.",
      inspection: "Check water supply, nozzle condition, hoses, valves, and pump operation."
    },
    {
      match: /air filter|muffler|spark arrestor|intake screen|exhaust/i,
      complaint: "The engine runs poorly and doesn't seem to have its usual power.",
      start: "It may start, but it doesn't always run smoothly.",
      running: "It seems to struggle when I try to use it at full power.",
      fuel: "I haven't found anything unusual in the fuel tank.",
      history: "The loss of power has gradually become noticeable.",
      inspection: "Inspect the air intake and exhaust for restrictions."
    },
    {
      match: /oil seal|lubricant|pump oil|gearbox|bearing|gear teeth/i,
      complaint: "The machine is making unusual noises or isn't operating smoothly.",
      start: "The engine usually starts normally.",
      running: "I hear unusual noise or feel vibration while the machine operates.",
      fuel: "The fuel system doesn't seem to be the issue.",
      history: "The noise or operating problem has been getting worse.",
      inspection: "Inspect lubrication condition, mechanical wear, and affected components."
    },
    {
      match: /governor|throttle|spring|linkage|cable/i,
      complaint: "The engine speed or equipment controls aren't responding normally.",
      start: "The engine usually starts.",
      running: "The engine speed doesn't respond the way I expect when I operate the controls.",
      fuel: "I haven't checked the fuel system.",
      history: "The control problem became noticeable during normal operation.",
      inspection: "Inspect the control linkage, springs, and cable operation with the equipment safely disabled."
    }
  ];

  function getProfile(fault, equipment) {
    const found = profiles.find(profile =>
      profile.match.test(fault)
    );

    return found || {
      complaint: `My ${equipment.toLowerCase()} isn't working the way it normally does.`,
      start: "I haven't noticed a clear starting pattern.",
      running: "The machine doesn't operate normally when I try to use it.",
      fuel: "I haven't checked the fuel system.",
      history: "I noticed the problem during normal use.",
      inspection: "Inspect the affected system using the equipment service manual."
    };
  }

  async function loadCases() {
    const [originalResponse, extraResponse] = await Promise.all([
      fetch("/static/realistic_cases.js"),
      fetch("/static/additional_100_cases.js")
    ]);

    if (!originalResponse.ok || !extraResponse.ok) {
      throw new Error("Unable to load repair case files.");
    }

    const originalSource = await originalResponse.text();
    const extraSource = await extraResponse.text();

    const original = extractData(
      originalSource, "cases", "[", "]"
    );

    const equipmentFaults = extractData(
      extraSource, "equipmentFaults", "{", "}"
    );

    const additional = [];

    for (const [equipment, faults] of Object.entries(equipmentFaults)) {
      for (const fault of faults) {
        const profile = getProfile(fault, equipment);

        additional.push({
          equipment,
          fault,
          complaint: profile.complaint,
          questions: [],
          profile,
          reason:
            "Confirm the suspected fault through inspection and testing. " +
            "Repair or replace the defective component according to the " +
            "manufacturer's service instructions, then verify operation."
        });
      }
    }

    return [...original, ...additional].map(repairCase => {
  const interview = caseInterviews[repairCase.fault];

  if (!interview) {
    return repairCase;
  }

  return {
    ...repairCase,
    complaint: interview.complaint,
    questions: interview.questions,
    inspection: interview.inspection
  };
});
  }

  try {
    const cases = await loadCases();

    if (cases.length !== 140) {
      throw new Error(
        `Expected 140 cases, but found ${cases.length}.`
      );
    }

    let deck = shuffle(cases);
let position = 0;

let money = 0;
let reputation = 0;

// Diagnosis scoring settings
const CORRECT_MONEY = 100;
const CORRECT_REPUTATION = 20;

const WRONG_MONEY = -50;
const WRONG_REPUTATION = -10;

const STREAK_PENALTY_MONEY = -100;
const STREAK_PENALTY_REPUTATION = -20;

// Track consecutive incorrect diagnoses
let consecutiveWrongAnswers = 0;

let current = null;
let diagnosed = false;
let questionCount = 0;

    game.innerHTML = `
      <h2>Small Engine Repair Advisor</h2>

      <p id="case-count"></p>
      <p id="game-money"></p>
      <p id="game-reputation"></p>

      <h3 id="customer-equipment"></h3>
      <p id="customer-complaint"></p>

      <h3>Customer Diagnostic Interview</h3>

      <p>
        Ask as many questions as you need before choosing a diagnosis.
      </p>

      <label for="diagnostic-question">
        Ask the customer a question:
      </label>

      <input
        id="diagnostic-question"
        type="text"
        maxlength="240"
        placeholder="Type your diagnostic question"
      >

      <button type="button" id="ask-question">
        Ask Customer
      </button>

      <p id="question-count"></p>

      <div
        id="customer-answer"
        aria-live="polite"
        style="white-space:pre-line"
      ></div>

      <button type="button" id="inspect-equipment">
        Inspect Equipment
      </button>

      <p id="inspection-result"></p>

      <h3>Choose Your Diagnosis</h3>

      <div id="diagnosis-options"></div>

      <p id="diagnosis-result" aria-live="polite"></p>

      <button type="button" id="next-customer">
        Next Customer
      </button>
    `;

    const get = id => document.getElementById(id);

    function showCustomer() {
      if (position >= deck.length) {
        deck = shuffle(cases);
        position = 0;
      }

      current = deck[position++];
      diagnosed = false;
      questionCount = 0;

      get("case-count").textContent =
        `Case ${position} of ${deck.length}`;

      get("game-money").textContent =
        `Money: $${money}`;

      get("game-reputation").textContent =
        `Reputation: ${reputation}`;

      get("customer-equipment").textContent =
        current.equipment;

      get("customer-complaint").textContent =
        "Customer: " + current.complaint;

      get("customer-answer").replaceChildren();
      get("inspection-result").textContent = "";
      get("diagnosis-result").textContent = "";
      get("diagnostic-question").value = "";

      get("question-count").textContent =
        "Questions asked: 0";

      get("ask-question").disabled = false;
      get("diagnostic-question").disabled = false;
      get("inspect-equipment").disabled = false;

      const options = get("diagnosis-options");
      options.replaceChildren();

      const alternatives = shuffle(
        [...new Set(
          cases
            .filter(c => c.equipment === current.equipment)
            .map(c => c.fault)
            .filter(f => f !== current.fault)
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

         if (answer === current.fault) {

    // Correct diagnosis
    money += CORRECT_MONEY;
    reputation += CORRECT_REPUTATION;

    // Reset incorrect answer streak
    consecutiveWrongAnswers = 0;

    get("diagnosis-result").textContent =
        "✅ Correct Diagnosis!\n" +
        "Shop Money: +$100\n" +
        "Reputation: +20\n\n" +
        current.reason;

} else {

    // Incorrect diagnosis
    money += WRONG_MONEY;
    reputation += WRONG_REPUTATION;

    consecutiveWrongAnswers++;

    let penaltyMessage =
        "❌ Incorrect Diagnosis!\n" +
        "Shop Money: -$50\n" +
        "Reputation: -10\n\n" +
        "Correct Diagnosis: " + current.fault +
        "\n" + current.reason;

    // Extra penalty for three consecutive mistakes
    if (consecutiveWrongAnswers === 3) {

        money += STREAK_PENALTY_MONEY;
        reputation += STREAK_PENALTY_REPUTATION;

        penaltyMessage +=
            "\n\n⚠️ THREE CONSECUTIVE WRONG DIAGNOSES!" +
            "\nAdditional Shop Loss: -$100" +
            "\nAdditional Reputation Loss: -20";
    }

    get("diagnosis-result").textContent =
        penaltyMessage;
}

          get("game-money").textContent =
            `Money: $${money}`;

          get("game-reputation").textContent =
            `Reputation: ${reputation}`;

          get("ask-question").disabled = true;
          get("diagnostic-question").disabled = true;
          get("inspect-equipment").disabled = true;

          options.querySelectorAll("button").forEach(btn => {
            btn.disabled = true;
          });
        });

        options.appendChild(button);
      });
    }

    function findCaseAnswer(question) {
  const q = question.toLowerCase().trim();
  const profile = current.profile ||
    getProfile(current.fault, current.equipment);

  const knownQuestions = current.questions || [];

  // Match questions already written for this case.
  const stopWords = new Set([
    "what", "when", "where", "which", "would",
    "could", "should", "about", "there", "their",
    "have", "does", "your", "with", "this",
    "that", "from", "been", "were", "they"
  ]);

  const words = text => new Set(
    text.toLowerCase().split(/\W+/)
      .filter(w => w.length > 3 && !stopWords.has(w))
  );

  const askedWords = words(q);
  let bestAnswer = "";
  let bestScore = 0;

  for (const item of knownQuestions) {
    if (!Array.isArray(item) || item.length < 2) continue;

    const matchWords = words(String(item[0]));
    let score = 0;

    for (const word of matchWords) {
      if (askedWords.has(word)) score++;
    }

    if (score > bestScore) {
      bestScore = score;
      bestAnswer = String(item[1]);
    }
  }
  // Prefer a matching case-specific answer over generic profiles.
if (bestScore >= 2 && bestAnswer) {
  return bestAnswer;
}
  // Check case-specific customer answers first.
if (bestScore >= 2 && bestAnswer) {
  return bestAnswer;
}

  // Prioritize direct questions about observable symptoms.
  if (/when|how long|first notice|started happening/.test(q)) {
    return profile.history;
  }

  if (/start|crank|pull cord|pull rope|turn over/.test(q)) {
    return profile.start;
  }

  if (/idle|accelerat|throttle|speed|power|stall|bog|running/.test(q)) {
    return profile.running;
  }

  if (/gas|fuel|choke|primer/.test(q)) {
    return profile.fuel;
  }

  if (/symptom|problem|wrong|describe|happening/.test(q)) {
    return current.complaint;
  }

  // Use existing case-specific answers when relevant.
  if (bestScore >= 2 && bestAnswer) {
    return bestAnswer;
  }

  if (/noise|sound|vibration|shake|rattle/.test(q)) {
    return "I've noticed something unusual while using it, but I haven't figured out where it's coming from.";
  }

  if (/belt|chain|blade|shaft|clutch|bearing|pulley/.test(q)) {
    return "I haven't taken anything apart to check those parts.";
  }

  if (/spark|ignition|battery|electrical|voltage/.test(q)) {
    return "I haven't tested that system. I only know what happens when I try to operate it.";
  }

  if (/maintenance|service|repair|replaced|changed/.test(q)) {
    return "I haven't had that system checked recently.";
  }

  if (/oil|lubrication|grease/.test(q)) {
    return "I haven't checked the lubrication condition yet.";
  }

  if (/water|pressure|spray|hose/.test(q) &&
      current.equipment === "Pressure washer") {
    return profile.running;
  }

  // Respond naturally to general customer questions.
if (/how|doing|working|act|behav|tell me|explain|what happens/.test(q)) {
  return profile.running || current.complaint;
}

// For unfamiliar questions, provide an observation
// rather than repeating "I'm not sure."
return profile.history || profile.running || current.complaint;
}

    function askCustomer() {
      if (diagnosed || !current) return;

      const input = get("diagnostic-question");
      const question = input.value.trim();

      if (!question) {
        input.focus();
        return;
      }

      const answer = findCaseAnswer(question);

      questionCount++;

      const history = get("customer-answer");

      const exchange = document.createElement("div");

      exchange.style.cssText =
        "margin:12px 0;padding:10px;" +
        "border:1px solid #888;border-radius:8px;";

      const mechanicLine = document.createElement("p");
      mechanicLine.textContent =
        "Mechanic: " + question;

      const customerLine = document.createElement("p");
      customerLine.textContent =
        "Customer: " + answer;

      exchange.append(mechanicLine, customerLine);
      history.appendChild(exchange);

      get("question-count").textContent =
        `Questions asked: ${questionCount}`;

      input.value = "";
      input.focus();
    }

    get("ask-question").addEventListener(
      "click", askCustomer
    );

    get("diagnostic-question").addEventListener(
      "keydown", event => {
        if (event.key === "Enter") {
          event.preventDefault();
          askCustomer();
        }
      }
    );

    get("inspect-equipment").addEventListener(
      "click", () => {
        if (diagnosed || !current) return;

        const profile = current.profile ||
          getProfile(current.fault, current.equipment);

        const clue =
  current.inspection ||
  profile.inspection ||
  "Inspect the equipment using the manufacturer's service manual.";


        get("inspection-result").textContent =
          "Inspection: " + clue;
      }
    );

    get("next-customer").addEventListener(
      "click", showCustomer
    );

    showCustomer();

  } catch (error) {
    console.error("Unified game error:", error);
  }
})();
