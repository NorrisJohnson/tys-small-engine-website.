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

      get("customer-equipment").textContent =
        current.equipment;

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
      const question = get("diagnostic-question")
        .value.trim().toLowerCase();

      if (!question) {
        get("customer-answer").textContent =
          "Please enter a question.";
        return;
      }

      const knownQuestion = (current.questions || [])
        .find(item => {
          const words = item[0].toLowerCase()
            .split(/\W+/)
            .filter(word => word.length > 4);

          return words.some(word => question.includes(word));
        });

      let answer;

      if (knownQuestion) {
        answer = knownQuestion[1];
      } else if (/when|how long/.test(question)) {
        answer = "I'm not sure exactly when it started.";
      } else if (/start|crank/.test(question)) {
        answer = "The starting behavior is as I described.";
      } else {
        answer =
          "I haven't checked that yet. You may need to inspect it.";
      }

      get("customer-answer").textContent =
        "Customer: " + answer;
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
