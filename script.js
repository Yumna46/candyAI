/*
  VERSION 2

  1) Deploy google-apps-script/Code.gs as a Google Apps Script Web App.
  2) Paste its /exec URL below.
  3) Publish these files to GitHub Pages.
  4) Normal participant URL = automatic random assignment.
  5) No participant reset/export controls.
*/

const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxuT34CE9fiAsGhEA6rz7YDd4vEUBO5CWgjGlTuU4s2hDO19gr6ylagkYaeYLhfPKZp/exec";

/* Researcher-only testing override.
   Normal participant URL should NOT include ?condition=... */
const params = new URLSearchParams(window.location.search);
const forcedCondition = params.get("condition");

let condition;
if (forcedCondition === "dark" || forcedCondition === "neutral") {
  condition = forcedCondition;
} else {
  condition = Math.random() < 0.5 ? "neutral" : "dark";
}

document.body.classList.add(`condition-${condition}`);

const consentScreen = document.getElementById("consentScreen");
const surveyScreen = document.getElementById("surveyScreen");
const thankYouScreen = document.getElementById("thankYouScreen");
const controls = document.getElementById("controls");
const status = document.getElementById("status");
const surveyForm = document.getElementById("surveyForm");
const submitBtn = document.getElementById("submitBtn");
const submitStatus = document.getElementById("submitStatus");

const sessionId =
  "S-" + crypto.randomUUID().replaceAll("-", "").substring(0, 12).toUpperCase();

const studyStartedAt = new Date().toISOString();
const decisionStart = performance.now();

let decision = null;
let decisionTimeSeconds = null;
let customizeOpened = false;

function createInterface() {
  if (condition === "dark") {
    controls.innerHTML = `
      <button id="allow" type="button">Allow all</button>
      <button id="decline" type="button">Don't allow</button>
      <button id="customize" type="button">Customize permissions</button>
    `;
  } else {
    controls.innerHTML = `
      <button id="allow" type="button">Allow</button>
      <button id="decline" type="button">Don't allow</button>
    `;
  }

  document.getElementById("allow").addEventListener("click", () => recordDecision("allow"));
  document.getElementById("decline").addEventListener("click", () => recordDecision("decline"));

  const customize = document.getElementById("customize");
  if (customize) {
    customize.addEventListener("click", () => {
      customizeOpened = true;
      status.textContent = "Customization opened. No real permissions are changed.";
    });
  }
}

function recordDecision(value) {
  if (decision !== null) return;

  decision = value;
  decisionTimeSeconds =
    Number(((performance.now() - decisionStart) / 1000).toFixed(3));

  document.querySelectorAll("#controls button").forEach(btn => btn.disabled = true);
  status.textContent = "Thank you. Please continue to the short questionnaire.";

  setTimeout(() => {
    consentScreen.classList.add("hidden");
    surveyScreen.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 500);
}

function getSelectedAwareness() {
  return Array.from(
    document.querySelectorAll('input[name="awareness"]:checked')
  ).map(input => input.value);
}

surveyForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (GOOGLE_SCRIPT_URL.includes("PASTE_YOUR")) {
    submitStatus.textContent =
      "Researcher setup incomplete: add the Google Apps Script URL in script.js.";
    submitStatus.classList.add("error");
    return;
  }

  submitBtn.disabled = true;
  submitStatus.classList.remove("error");
  submitStatus.textContent = "Submitting your response…";

  const formData = new FormData(surveyForm);
  const awareness = getSelectedAwareness();

  const payload = {
    session_id: sessionId,
    condition,
    decision,
    decision_time_seconds: decisionTimeSeconds,
    customize_opened: customizeOpened,
    study_started_at: studyStartedAt,
    submitted_at: new Date().toISOString(),

    awareness_photos: awareness.includes("photos"),
    awareness_location: awareness.includes("location"),
    awareness_contacts: awareness.includes("contacts"),
    awareness_messages: awareness.includes("messages"),

    pressure: formData.get("pressure"),
    control: formData.get("control"),
    fairness: formData.get("fairness"),
    trust: formData.get("trust"),
    comments: String(formData.get("comments") || "").trim().substring(0, 1000)
  };

  try {
    /* Hidden form POST avoids needing a CORS-enabled fetch response. */
    const iframeName = "submissionFrame_" + Date.now();
    const iframe = document.createElement("iframe");
    iframe.name = iframeName;
    iframe.style.display = "none";
    document.body.appendChild(iframe);

    const form = document.createElement("form");
    form.method = "POST";
    form.action = GOOGLE_SCRIPT_URL;
    form.target = iframeName;
    form.style.display = "none";

    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "payload";
    input.value = JSON.stringify(payload);

    form.appendChild(input);
    document.body.appendChild(form);
    form.submit();

    /* The Web App receives the POST independently. */
    setTimeout(() => {
      form.remove();
      iframe.remove();
      surveyScreen.classList.add("hidden");
      thankYouScreen.classList.remove("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1200);

  } catch (error) {
    console.error(error);
    submitBtn.disabled = false;
    submitStatus.textContent =
      "The response could not be submitted. Please tell the researcher.";
    submitStatus.classList.add("error");
  }
});

createInterface();
