(() => {
  const form = document.getElementById("sms-consent-form");
  if (!form) return;

  const endpoint = form.dataset.endpoint || "";
  const status = document.getElementById("sms-consent-status");
  const submit = document.getElementById("sms-consent-submit");
  const phone = document.getElementById("sms-consent-phone");
  const consent = document.getElementById("sms-consent-checkbox");
  const website = document.getElementById("sms-consent-website");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    status.className = "mt-20";

    if (!endpoint || !/^https:\/\//i.test(endpoint)) {
      status.textContent = "SMS consent registration is temporarily unavailable. Please try again later.";
      status.classList.add("text-danger");
      return;
    }
    if (!phone.value.trim() || !consent.checked) {
      status.textContent = "Enter your mobile number and check the consent box to continue.";
      status.classList.add("text-danger");
      return;
    }

    submit.disabled = true;
    status.textContent = "Recording your consent…";
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone.value.trim(),
          consent: consent.checked,
          consent_version: "bizkite-sms-consent-v1",
          submission_id: crypto.randomUUID(),
          website: website.value,
        }),
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        throw new Error(result.error || "We could not record your consent.");
      }
      form.reset();
      status.textContent = "Your consent has been recorded. BizKite LLC may now text you customer-care replies about your inquiry. Message frequency varies; message and data rates may apply. Reply STOP to opt out or HELP for help.";
      status.classList.add("text-success");
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : "We could not record your consent. Please try again.";
      status.classList.add("text-danger");
    } finally {
      submit.disabled = false;
    }
  });
})();
