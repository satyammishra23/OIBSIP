const MAX_DIGITS = 12;

const state = {
  tokens: [],          // numbers and operators waiting to be calculated
  current: "0",        // the number being typed right now
  entering: true,      // false right after an operator is pressed
  justEvaluated: false,
  error: ""
};

const resultEl = document.getElementById("result");
const expressionEl = document.getElementById("expression");
const buttons = document.querySelectorAll(".key");

const keyboardOperators = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function reset() {
  state.tokens = [];
  state.current = "0";
  state.entering = true;
  state.justEvaluated = false;
  state.error = "";
}

/* ---------- input ---------- */

function inputDigit(digit) {
  if (state.error) reset();
  if (state.justEvaluated) {
    state.tokens = [];
    state.justEvaluated = false;
    state.entering = false;
  }
  if (!state.entering) {
    state.current = "0";
    state.entering = true;
  }
  if (state.current === "0") {
    state.current = digit;
  } else if (state.current.replace(".", "").length < MAX_DIGITS) {
    state.current += digit;
  }
}

function inputDecimal() {
  if (state.error) reset();
  if (state.justEvaluated) {
    state.tokens = [];
    state.justEvaluated = false;
    state.entering = false;
  }
  if (!state.entering) {
    state.current = "0";
    state.entering = true;
  }
  if (!state.current.includes(".")) {
    state.current += ".";
  }
}

function chooseOperator(operator) {
  if (state.error) {
    reset();
    return;
  }

  if (state.justEvaluated) {
    // carry on from the previous answer
    state.tokens = [Number(state.current)];
    state.justEvaluated = false;
  } else if (state.entering) {
    state.tokens.push(Number(state.current));
  } else {
    // operator pressed twice: just swap it
    state.tokens[state.tokens.length - 1] = operator;
    return;
  }

  state.tokens.push(operator);
  state.entering = false;
}

function backspace() {
  if (state.error) {
    reset();
    return;
  }
  if (!state.entering || state.justEvaluated) return;
  state.current = state.current.slice(0, -1) || "0";
}

function evaluate() {
  if (state.error) {
    reset();
    return;
  }
  if (state.justEvaluated) return;

  if (state.entering) {
    state.tokens.push(Number(state.current));
  } else {
    state.tokens.pop(); // expression ended with an operator, drop it
  }

  try {
    const answer = calculate(state.tokens);
    state.current = toDisplayString(answer);
    state.justEvaluated = true;
    state.entering = false;
  } catch (err) {
    state.error = "Cannot divide by 0";
    state.tokens = [];
  }
}

/* ---------- maths ---------- */

// × and ÷ bind tighter than + and −, so 5 + 3 × 2 = 11.
function calculate(tokens) {
  const terms = [tokens[0]];

  for (let i = 1; i < tokens.length; i += 2) {
    const operator = tokens[i];
    const value = tokens[i + 1];

    if (operator === "×") {
      terms[terms.length - 1] *= value;
    } else if (operator === "÷") {
      if (value === 0) throw new Error("Division by zero");
      terms[terms.length - 1] /= value;
    } else if (operator === "−") {
      terms.push(-value);
    } else {
      terms.push(value);
    }
  }

  return terms.reduce((sum, term) => sum + term, 0);
}

function toDisplayString(n) {
  const rounded = parseFloat(n.toPrecision(12)); // 0.1 + 0.2 -> 0.3
  const tooBig = Math.abs(rounded) >= 1e12;
  const tooSmall = rounded !== 0 && Math.abs(rounded) < 1e-9;
  return tooBig || tooSmall ? rounded.toExponential(5) : String(rounded);
}

function formatNumber(value) {
  const [whole, decimals] = String(value).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimals !== undefined ? `${grouped}.${decimals}` : grouped;
}

/* ---------- screen ---------- */

function render() {
  if (state.error) {
    resultEl.textContent = state.error;
    expressionEl.textContent = "";
  } else {
    resultEl.textContent = formatNumber(state.current);
    const shown = state.tokens.map(token =>
      typeof token === "number" ? formatNumber(toDisplayString(token)) : token
    );
    expressionEl.textContent = shown.join(" ") + (state.justEvaluated ? " =" : "");
  }

  resultEl.classList.toggle("is-long", resultEl.textContent.length > 10);

  const waiting = !state.entering && !state.justEvaluated && !state.error;
  const lastToken = state.tokens[state.tokens.length - 1];
  buttons.forEach(btn => {
    if (btn.dataset.operator) {
      btn.classList.toggle("is-active", waiting && btn.dataset.operator === lastToken);
    }
  });
}

/* ---------- events ---------- */

function handleKey(btn) {
  if (btn.dataset.digit) inputDigit(btn.dataset.digit);
  else if (btn.dataset.operator) chooseOperator(btn.dataset.operator);
  else if (btn.dataset.action === "decimal") inputDecimal();
  else if (btn.dataset.action === "backspace") backspace();
  else if (btn.dataset.action === "equals") evaluate();
  else if (btn.dataset.action === "clear") reset();
  render();
}

buttons.forEach(btn => {
  btn.addEventListener("click", () => handleKey(btn));
});

document.addEventListener("keydown", event => {
  let selector = null;

  if (/^[0-9]$/.test(event.key)) selector = `[data-digit="${event.key}"]`;
  else if (event.key in keyboardOperators) selector = `[data-operator="${keyboardOperators[event.key]}"]`;
  else if (event.key === "." || event.key === ",") selector = `[data-action="decimal"]`;
  else if (event.key === "Enter" || event.key === "=") selector = `[data-action="equals"]`;
  else if (event.key === "Backspace") selector = `[data-action="backspace"]`;
  else if (event.key === "Escape" || event.key.toLowerCase() === "c") selector = `[data-action="clear"]`;

  if (!selector) return;

  event.preventDefault();
  const btn = document.querySelector(selector);
  btn.classList.add("is-pressed");
  setTimeout(() => btn.classList.remove("is-pressed"), 100);
  handleKey(btn);
});

render();