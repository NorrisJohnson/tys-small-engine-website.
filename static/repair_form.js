// Ty's Small Engine Repair
// Customer Repair Request Form

(function () {
  "use strict";

  function initializeRepairForm() {
    const form = document.getElementById("repairRequestForm");

    if (!form) {
      console.error("Repair request form was not found.");
      return;
    }

    const status = document.getElementById("repairFormStatus");
    const button = form.querySelector('button[type="submit"]');

    if (!status || !button) {
      console.error("Repair form status or button is missing.");
      return;
    }

    if (form.dataset.initialized === "true") {
      return;
    }

    form.dataset.initialized = "true";

    form.addEventListener("submit", async function (event) {
      event.preventDefault();

      if (!form.reportValidity()) {
        return;
      }

      const value = id => {
        const element = document.getElementById(id);
        return element ? element.value.trim() : "";
      };

      const token = form.querySelector(
        '[name="cf-turnstile-response"]'
      )?.value || "";

      if (!token) {
        status.textContent =
          "Please complete the security verification.";
        return;
      }

      const data = {
        name: value("customerName"),
        phone: value("customerPhone"),
        email: value("customerEmail"),
        equipment: value("equipmentType"),
        model: value("equipmentModel"),
        problem: value("problemDescription"),
        turnstileToken: token
      };

      button.disabled = true;
      status.textContent = "Submitting your repair request...";

      try {
        const response = await fetch("/api/repair-request", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(data)
        });

        const contentType =
          response.headers.get("content-type") || "";

        if (!contentType.includes("application/json")) {
          if (response.status === 429) {
            throw new Error(
              "Too many requests. Please wait before trying again."
            );
          }

          throw new Error(
            `Server error ${response.status}. Please try again later.`
          );
        }

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to submit repair request."
          );
        }

        if (!result.request_id) {
          throw new Error(
            "The request was accepted, but no reference number was returned. " +
            "Please check your email before trying again."
          );
        }

        status.textContent =
          "Success! Your repair request was submitted. " +
          "Reference Number: " + result.request_id +
          ". Please save this number.";

        form.reset();

      } catch (error) {
        status.textContent =
          error.message || "Unable to submit your request.";

      } finally {
        button.disabled = false;

        if (window.turnstile) {
          window.turnstile.reset();
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initializeRepairForm
    );
  } else {
    initializeRepairForm();
  }
})();
