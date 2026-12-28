// Ty's Small Engine Repair
// Unified 140-Case Diagnostic Game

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
    let depth = 0;
    let quoted = false;
    let escaped = false;

    for (let i = begin; i < source.length; i++) {
      const char = source[i];

      if (quoted) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === '"') quoted = false;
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
        additional.push({
          equipment,
          fault,
          complaint:
            `My ${equipment.toLowerCase()} isn't working correctly. ` +
            `Can you help me figure out what's wrong?`,
          questions: [],
          reason:
            "Inspect the suspected component, confirm the fault, " +
            "and follow the correct equipment service manual."
        });
      }
    }

    return [...original, ...additional];
  }

  function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  try {
    const cases = await loadCases();

    // Do not replace the existing game unless both sets load.
    if (cases.length !== 140) {
      throw new Error(
        `Expected 140 cases, but found ${cases.length}.`
      );
    }

    let deck = shuffle(cases);
    let position = 0;
    let money = 0;
    let reputation = 0;
    let current;
    let diagnosed = false;

    game.innerHTML = `
      <h2>Small Engine Repair Advisor</h2>

      <p id="case-count"></p>
      <p id="game-money"></p>
      <p id="game-reputation"></p>

      <h3 id="customer-equipment"></h3>
      <p id="customer-complaint"></p>

      <h3>Customer Diagnostic Interview</h3>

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

      <p id="customer-answer" aria-live="polite"></p>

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

      get("case-count").textContent =
        `Case ${position} of ${deck.length}`;

      get("game-money").textContent =
        `Money: $${money}`;

      get("game-reputation").textContent =
        `Reputation: ${reputation}`;

      get("customer-answer").replaceChildren();
get("customer-answer").style.whiteSpace = "pre-line";

      get("customer-complaint").textContent =
        current.complaint;

      get("customer-answer").textContent = "";
      get("inspection-result").textContent = "";
      get("diagnosis-result").textContent = "";
      get("diagnostic-question").value = "";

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

          diagnosed = true;

          if (answer === current.fault) {
            money += 50;
            reputation += 10;

            get("diagnosis-result").textContent =
              "Correct diagnosis! " + current.reason;
          } else {
            get("diagnosis-result").textContent =
              "Not quite. The expected diagnosis is " +
              current.fault + ". " + current.reason;
          }

          get("game-money").textContent =
            `Money: $${money}`;

          get("game-reputation").textContent =
            `Reputation: ${reputation}`;
        });

        options.appendChild(button);
      });
    }

 function askCustomer() {
  const input = get("diagnostic-question");
  const question = input.value.trim().toLowerCase();

  if (!question) {
    get("customer-answer").textContent =
      "Please ask the customer a question.";
    return;
  }

  const complaint = (current.complaint || "").toLowerCase();
  const fault = (current.fault || "").toLowerCase();

  let answer = "";

  // Use case-specific diagnostic clues first.
  const knownQuestion = (current.questions || []).find(item => {
    const words = item[0].toLowerCase()
      .split(/\W+/)
      .filter(word => word.length > 4);

    return words.some(word => question.includes(word));
  });

  if (knownQuestion) {
    answer = knownQuestion[1];
  }

  else if (/symptom|problem|wrong|happening/.test(question)) {
    answer = current.complaint || "The machine isn't working correctly.";
  }

  else if (/start|crank|turn over/.test(question)) {
    if (/start|crank|starter/.test(complaint)) {
      answer = "The starting problem is what made me bring it in.";
    } else {
      answer = "It starts, but something else isn't working properly.";
    }
  }

  else if (/fuel|gas|carburetor|choke/.test(question)) {
    if (/fuel|carburetor|choke|primer/.test(fault)) {
      answer =
        "I've noticed the engine doesn't always run consistently.";
    } else {
      answer =
        "I haven't noticed anything unusual with the fuel.";
    }
  }

  else if (/spark|ignition|battery|electrical/.test(question)) {
    answer =
      "I haven't tested the electrical system. Could you check it?";
  }

  else if (/idle|throttle|accelerat|speed|power/.test(question)) {
    if (/idle|throttle|speed|power/.test(complaint)) {
      answer =
        "The problem changes when the engine speed changes.";
    } else {
      answer =
        "I haven't noticed any difference at different speeds.";
    }
  }

  else if (/belt|chain|blade|pulley|shaft|clutch/.test(question)) {
    answer =
      "I haven't inspected those parts. Could you check them?";
  }

  else if (/maintenance|service|repair|replace|changed/.test(question)) {
    answer =
      "I haven't had that system serviced recently.";
  }

  else if (/when|how long|first notice/.test(question)) {
    answer =
      "I noticed it recently, but I don't remember the exact date.";
  }

  else {
    answer =
      "I'm not sure about that. You may need to inspect the equipment.";
  }

  // Keep a complete history of the customer interview.
const history = get("customer-answer");

const questionLine = document.createElement("p");
questionLine.textContent = "🔧 Mechanic: " + input.value.trim();

const answerLine = document.createElement("p");
answerLine.textContent = "👤 Customer: " + answer;

history.appendChild(questionLine);
history.appendChild(answerLine);

// Clear the question box so the player can ask again.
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
        const clue = current.questions?.[0]?.[1];

        get("inspection-result").textContent =
          clue || "Inspect the equipment using the service manual.";
      }
    );

    get("next-customer").addEventListener(
      "click", showCustomer
    );

    showCustomer();

  } catch (error) {
    console.error("Unified game error:", error);
    // Existing game stays visible if loading fails.
  }
})();
