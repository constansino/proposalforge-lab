const elements = {
  projectType: document.querySelector("#projectType"),
  goalType: document.querySelector("#goalType"),
  baseRate: document.querySelector("#baseRate"),
  hours: document.querySelector("#hours"),
  timeline: document.querySelector("#timeline"),
  proofLevel: document.querySelector("#proofLevel"),
  proofValue: document.querySelector("#proofValue"),
  riskLevel: document.querySelector("#riskLevel"),
  revisions: document.querySelector("#revisions"),
  objective: document.querySelector("#objective"),
  deliverables: document.querySelector("#deliverables"),
  layers: [...document.querySelectorAll('.stack input[type="checkbox"]')],
  leanPrice: document.querySelector("#leanPrice"),
  recommendedPrice: document.querySelector("#recommendedPrice"),
  expandedPrice: document.querySelector("#expandedPrice"),
  leanMeta: document.querySelector("#leanMeta"),
  recommendedMeta: document.querySelector("#recommendedMeta"),
  expandedMeta: document.querySelector("#expandedMeta"),
  scopeBoundary: document.querySelector("#scopeBoundary"),
  paymentRhythm: document.querySelector("#paymentRhythm"),
  riskNote: document.querySelector("#riskNote"),
  expansionNote: document.querySelector("#expansionNote"),
  clientSummary: document.querySelector("#clientSummary"),
  copySummary: document.querySelector("#copySummary"),
  walletAddress: document.querySelector("#walletAddress"),
  copyWallet: document.querySelector("#copyWallet")
};

const timelineFactor = {
  normal: 1,
  tight: 1.15,
  rush: 1.3
};

const riskFactor = {
  low: 0.94,
  medium: 1,
  high: 1.14
};

const proofFactor = {
  1: 0.9,
  2: 0.96,
  3: 1,
  4: 1.08,
  5: 1.15
};

const projectMeta = {
  "website refresh": "a cleaner website path with faster decision support",
  "launch sprint": "a launch-focused proposal with execution speed built in",
  "growth audit": "a diagnostic proposal with ranked action paths",
  "automation build": "an automation proposal tied to labor reduction",
  "conversion package": "a conversion-focused offer with faster wins first",
  "retainer kickoff": "a kickoff proposal designed to turn into recurring work"
};

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(Math.round(value));
}

function titleCase(value) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildScopeBoundary(riskLevel, revisions, hours) {
  if (riskLevel === "high") {
    return "Decision risk is high, so the proposal should define what is explicitly not included and cap feedback windows before production starts.";
  }

  if (Number(revisions) >= 3) {
    return "Revision rounds are the likely profit leak. Treat anything beyond the agreed rounds as a paid change request, not silent rework.";
  }

  if (hours >= 40) {
    return "This is large enough to split into phased approvals. Keep discovery, production, and handoff distinct so the client cannot blur them into one unlimited scope.";
  }

  return "Main boundary is scope drift. Tie the proposal to one client outcome, one delivery lane, and one approval chain.";
}

function buildRiskNote(timeline, proofLevel, riskLevel) {
  if (timeline === "rush") {
    return "Timeline pressure is the main risk. Keep the rush premium visible and lock client response windows before committing.";
  }

  if (Number(proofLevel) <= 2) {
    return "Proof is still light, so the proposal should promise clarity and execution quality rather than overclaiming business outcomes.";
  }

  if (riskLevel === "high") {
    return "Stakeholder uncertainty is the key risk. Add a clear checkpoint before build work expands.";
  }

  return "Primary risk is commercial ambiguity. Keep deliverables and decision points crisp so the middle proposal feels safest to buy.";
}

function calculateProposal() {
  const projectType = elements.projectType.value;
  const goalType = elements.goalType.value;
  const baseRate = Number(elements.baseRate.value) || 0;
  const hours = Number(elements.hours.value) || 0;
  const timeline = elements.timeline.value;
  const proofLevel = elements.proofLevel.value;
  const riskLevel = elements.riskLevel.value;
  const revisions = Number(elements.revisions.value);
  const objective = elements.objective.value.trim();
  const deliverables = elements.deliverables.value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const layers = elements.layers.filter((item) => item.checked).map((item) => item.value);

  const shapedBase =
    baseRate * hours * timelineFactor[timeline] * riskFactor[riskLevel] * proofFactor[proofLevel];
  const revisionLoad = 1 + Math.max(0, revisions - 2) * 0.06;
  const layerValue = layers.length * Math.max(baseRate * 1.15, 180);
  const recommended = shapedBase * revisionLoad + layerValue;
  const lean = recommended * 0.76;
  const expanded = recommended * 1.34 + baseRate * 3;

  const deposit = recommended * 0.5;
  const midpoint = recommended * 0.3;
  const final = recommended * 0.2;

  elements.proofValue.textContent = `${proofLevel} / 5`;
  elements.leanPrice.textContent = formatMoney(lean);
  elements.recommendedPrice.textContent = formatMoney(recommended);
  elements.expandedPrice.textContent = formatMoney(expanded);

  elements.leanMeta.textContent = "Narrower scope with fewer support layers and tighter approvals.";
  elements.recommendedMeta.textContent = `Best anchor for ${projectMeta[projectType]}.`;
  elements.expandedMeta.textContent = "Adds faster access, wider support, and more strategic coverage.";

  elements.scopeBoundary.textContent = buildScopeBoundary(riskLevel, revisions, hours);
  elements.paymentRhythm.textContent =
    `Suggested payment rhythm: 50% deposit ${formatMoney(deposit)}, 30% midpoint ${formatMoney(midpoint)}, and 20% final ${formatMoney(final)}.`;
  elements.riskNote.textContent = buildRiskNote(timeline, proofLevel, riskLevel);
  elements.expansionNote.textContent = layers.length
    ? `${layers.map(titleCase).join(", ")} can be framed as visible proposal layers now and positioned as upgrade triggers later.`
    : "No proposal layers are selected yet, so the offer competes more directly on price. Add one or two support layers to widen perceived value.";

  elements.clientSummary.value = [
    `Recommended proposal for ${projectType}:`,
    ``,
    `Objective: ${objective || "Clarify the client objective before sending."}`,
    `Primary goal: ${goalType}.`,
    `Deliverables: ${deliverables.length ? deliverables.slice(0, 5).join(", ") : "To be defined"}.`,
    ``,
    `Proposal tracks:`,
    `Lean ${formatMoney(lean)} for a narrower delivery version.`,
    `Recommended ${formatMoney(recommended)} as the main proposal path.`,
    `Expanded ${formatMoney(expanded)} for faster access and broader delivery coverage.`,
    ``,
    `Boundary note: ${buildScopeBoundary(riskLevel, revisions, hours)}`,
    `Risk note: ${buildRiskNote(timeline, proofLevel, riskLevel)}`,
    `Payment rhythm: 50% deposit, 30% midpoint, 20% final.`,
    `Included layers: ${layers.length ? layers.map(titleCase).join(", ") : "None selected yet"}.`,
    `Commercial framing: keep the middle proposal as the safest buying path, make the lower tier clearly narrower, and let premium speed remain expensive on purpose.`
  ].join("\n");
}

async function copyText(text, button) {
  const original = button.textContent;

  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
  } catch (error) {
    button.textContent = "Copy failed";
  }

  window.setTimeout(() => {
    button.textContent = original;
  }, 1200);
}

[
  elements.projectType,
  elements.goalType,
  elements.baseRate,
  elements.hours,
  elements.timeline,
  elements.proofLevel,
  elements.riskLevel,
  elements.revisions,
  elements.objective,
  elements.deliverables,
  ...elements.layers
].forEach((element) => {
  element.addEventListener("input", calculateProposal);
  element.addEventListener("change", calculateProposal);
});

elements.copySummary.addEventListener("click", () => {
  copyText(elements.clientSummary.value, elements.copySummary);
});

elements.copyWallet.addEventListener("click", () => {
  copyText(elements.walletAddress.textContent.trim(), elements.copyWallet);
});

calculateProposal();
