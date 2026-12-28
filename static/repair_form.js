// Ty's Small Engine Repair - Repair Request Form

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("repairRequestForm");
  if (!form) return;

  const status = document.getElementById("repairFormStatus");
  const button = form.querySelector('button[type="submit"]');

  if (!status || !button) {
    console.error("Repair form elements are missing.");
    return;
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const value = id =>
      document.getElementById(id)?.value.trim() || "";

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
    status.textContent = "Sending your repair request...";

    try {
      const response = await fetch("/api/repair-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });

     const contentType = response.headers.get("content-type") || "";

if (!contentType.includes("application/json")) {
  if (response.status === 429) {
    throw new Error(
      "Too many repair requests. Please wait before trying again."
    );
  }

  throw new Error(
    `Server returned HTTP ${response.status}. Please try again later.`
  );
}

const contentType = response.headers.get("content-type") || "";

if (!contentType.includes("application/json")) {
  if (response.status === 429) {
    throw new Error(
      "Too many repair requests. Please wait before trying again."
    );
  }

  throw new Error(
    `Server error ${response.status}. Please call (910) 660-9720.`
  );
}

const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "The request could not be sent."
        );
      }

      status.textContent = result.request_id
  ? `Your repair request was submitted successfully! Reference number: ${result.request_id}. Please save this number.`
  : result.message;
      form.reset();

    } catch (error) {
      status.textContent =
        error.message || "Unable to submit the request.";
    } finally {
      button.disabled = false;

      if (window.turnstile) {
        window.turnstile.reset();
      }
    }
  });
});
