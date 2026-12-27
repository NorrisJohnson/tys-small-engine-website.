// Ty's Small Engine Repair
// Free-Question Customer Interview System

(function () {
  "use strict";

  function initializeFreeQuestions() {
    const game = document.querySelector("#game .game");

    if (!game) {
      console.log("Game container not found.");
      return;
    }

    if (document.getElementById("free-question-system")) {
      return;
    }

    // Create the customer interview section
    const interview = document.createElement("div");

    interview.id = "free-question-system";

    interview.style.cssText = `
      background: #102b46;
      color: white;
      padding: 20px;
      margin-top: 20px;
      border: 2px solid #2878c8;
      border-radius: 12px;
    `;

    interview.innerHTML = `
      <h3>🔧 Customer Diagnostic Interview</h3>

      <p>Ask the customer questions to diagnose the problem.</p>

      <input
        type="text"
        id="customer-question"
        placeholder="Type your question here..."
        maxlength="240"
        style="
          width: 100%;
          padding: 12px;
          margin-bottom: 10px;
          border-radius: 8px;
          border: 1px solid #2878c8;
          box-sizing: border-box;
        "
      >

      <button
        type="button"
        id="ask-customer"
        style="
          background: #2878c8;
          color: white;
          padding: 12px 20px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        "
      >
        Ask Customer
      </button>

      <div
        id="customer-response"
        role="status"
        aria-live="polite"
        style="margin-top: 15px;"
      ></div>
    `;

    game.appendChild(interview);

    const questionInput =
      document.getElementById("customer-question");

    const responseBox =
      document.getElementById("customer-response");

    const askButton =
      document.getElementById("ask-customer");

    function answerQuestion() {
      const question = questionInput.value.trim().toLowerCase();

      if (!question) {
        responseBox.textContent =
          "Please enter a question for the customer.";
        return;
      }

      const equipment =
        document.getElementById("equipment")?.textContent || "";

      const complaint =
        document.getElementById("symptom")?.textContent || "";

      const context = (equipment + " " + complaint).toLowerCase();

      let answer =
        "I'm not sure. You may need to inspect the equipment.";

      if (/start|crank|turn over/.test(question)) {
        if (/won't start|not start|never fires|does not crank/.test(context)) {
          answer =
            "I've been having trouble starting it.";
        } else {
          answer =
            "It starts, but I'm still having the problem I described.";
        }
      }

      else if (/fuel|gas|carburetor/.test(question)) {
        answer =
          "I haven't checked the fuel system yet.";
      }

      else if (/spark|spark plug|ignition/.test(question)) {
        answer =
          "I haven't checked whether it's getting spark.";
      }

      else if (/choke/.test(question)) {
        if (/choke/.test(context)) {
          answer =
            "Changing the choke seems to affect how it runs.";
        } else {
          answer =
            "I haven't tried adjusting the choke.";
        }
      }

      else if (/oil|smoke/.test(question)) {
        if (/oil|smoke/.test(context)) {
          answer =
            "Yes, the oil or smoke issue is part of what I noticed.";
        } else {
          answer =
            "I haven't noticed anything unusual with the oil.";
        }
      }

      else if (/belt|chain|blade|auger|tine/.test(question)) {
        answer =
          "I haven't inspected those parts yet.";
      }

      else if (/battery|voltage|electrical/.test(question)) {
        answer =
          "I haven't tested the electrical system.";
      }

      else if (/noise|sound|vibration/.test(question)) {
        answer =
          "I haven't noticed any additional unusual sounds.";
      }

      else if (/when|how long/.test(question)) {
        answer =
          "I'm not sure exactly when it started.";
      }

      responseBox.textContent = "Customer: " + answer;

      questionInput.value = "";
      questionInput.focus();
    }

    askButton.addEventListener("click", answerQuestion);

    questionInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        answerQuestion();
      }
    });

    // Clear previous answers when a new customer appears
    const symptomElement = document.getElementById("symptom");

    if (symptomElement) {
      const observer = new MutationObserver(function () {
        responseBox.textContent = "";
        questionInput.value = "";
      });

      observer.observe(symptomElement, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initializeFreeQuestions
    );
  } else {
    initializeFreeQuestions();
  }
})();
