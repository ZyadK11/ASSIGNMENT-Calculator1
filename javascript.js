const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");
const clearButton = document.querySelector('[data-action="clear"]');

let currentValue = "0";
let storedValue = null;
let activeOperator = null;
let waitingForOperand = false;
let lastOperand = null;
let lastOperator = null;

const operatorSymbols = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷"
};

function formatNumber(value) {
  if (!Number.isFinite(value)) return "خطأ";

  const absolute = Math.abs(value);
  if ((absolute >= 1e10 || (absolute > 0 && absolute < 1e-8))) {
    return value.toExponential(6).replace(/\.0+e/, "e");
  }

  return Number.parseFloat(value.toPrecision(12)).toString();
}

function calculate(first, second, operator) {
  if (operator === "+") return first + second;
  if (operator === "-") return first - second;
  if (operator === "*") return first * second;
  if (operator === "/") return second === 0 ? NaN : first / second;
  return second;
}

function updateDisplay() {
  display.textContent = currentValue;
  clearButton.textContent = currentValue === "0" && storedValue === null ? "AC" : "C";

  document.querySelectorAll(".key-operator").forEach((button) => {
    button.classList.toggle(
      "is-active",
      waitingForOperand && button.dataset.value === activeOperator
    );
  });
}

function inputNumber(number) {
  if (currentValue === "خطأ" || waitingForOperand) {
    currentValue = number;
    waitingForOperand = false;
  } else if (currentValue === "0") {
    currentValue = number;
  } else if (currentValue.replace("-", "").replace(".", "").length < 11) {
    currentValue += number;
  }
}

function inputDecimal() {
  if (currentValue === "خطأ" || waitingForOperand) {
    currentValue = "0.";
    waitingForOperand = false;
    return;
  }

  if (!currentValue.includes(".")) currentValue += ".";
}

function chooseOperator(nextOperator) {
  if (currentValue === "خطأ") return;

  const inputValue = Number(currentValue);

  if (activeOperator && !waitingForOperand) {
    const result = calculate(storedValue, inputValue, activeOperator);
    currentValue = formatNumber(result);
    storedValue = Number(currentValue);
  } else if (storedValue === null) {
    storedValue = inputValue;
  }

  if (currentValue === "خطأ") {
    resetAfterError();
    return;
  }

  activeOperator = nextOperator;
  waitingForOperand = true;
  lastOperator = null;
  lastOperand = null;
  expression.textContent = `${formatNumber(storedValue)} ${operatorSymbols[nextOperator]}`;
}

function equals() {
  if (currentValue === "خطأ") return;

  const inputValue = Number(currentValue);
  const operator = activeOperator || lastOperator;
  const operand = activeOperator ? inputValue : lastOperand;

  if (!operator || operand === null) return;

  const first = activeOperator ? storedValue : inputValue;
  const result = calculate(first, operand, operator);
  expression.textContent = `${formatNumber(first)} ${operatorSymbols[operator]} ${formatNumber(operand)} =`;
  currentValue = formatNumber(result);

  if (currentValue === "خطأ") {
    resetAfterError(false);
    return;
  }

  lastOperator = operator;
  lastOperand = operand;
  storedValue = null;
  activeOperator = null;
  waitingForOperand = true;
}

function toggleSign() {
  if (currentValue !== "0" && currentValue !== "خطأ") {
    currentValue = currentValue.startsWith("-")
      ? currentValue.slice(1)
      : `-${currentValue}`;
  }
}

function percent() {
  if (currentValue === "خطأ") return;
  currentValue = formatNumber(Number(currentValue) / 100);
}

function clear() {
  if (currentValue !== "0" && currentValue !== "خطأ") {
    currentValue = "0";
    waitingForOperand = false;
  } else {
    currentValue = "0";
    storedValue = null;
    activeOperator = null;
    waitingForOperand = false;
    lastOperand = null;
    lastOperator = null;
    expression.textContent = "";
  }
}

function resetAfterError(clearExpression = true) {
  storedValue = null;
  activeOperator = null;
  waitingForOperand = true;
  lastOperand = null;
  lastOperator = null;
  if (clearExpression) expression.textContent = "";
}

function runAction(action, value) {
  if (action === "number") inputNumber(value);
  if (action === "decimal") inputDecimal();
  if (action === "operator") chooseOperator(value);
  if (action === "equals") equals();
  if (action === "sign") toggleSign();
  if (action === "percent") percent();
  if (action === "clear") clear();
  updateDisplay();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  runAction(button.dataset.action, button.dataset.value);
});

document.addEventListener("keydown", (event) => {
  const keyMap = {
    Enter: ["equals"],
    "=": ["equals"],
    Escape: ["clear"],
    Backspace: ["backspace"],
    "%": ["percent"],
    ".": ["decimal"],
    ",": ["decimal"],
    "+": ["operator", "+"],
    "-": ["operator", "-"],
    "*": ["operator", "*"],
    "/": ["operator", "/"]
  };

  const mapped = /^\d$/.test(event.key)
    ? ["number", event.key]
    : keyMap[event.key];

  if (!mapped) return;
  event.preventDefault();

  if (mapped[0] === "backspace") {
    currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
    updateDisplay();
    return;
  }

  runAction(mapped[0], mapped[1]);

  const selector = mapped[1]
    ? `[data-action="${mapped[0]}"][data-value="${mapped[1]}"]`
    : `[data-action="${mapped[0]}"]`;
  const button = document.querySelector(selector);
  button?.classList.add("is-pressed");
  setTimeout(() => button?.classList.remove("is-pressed"), 100);
});

updateDisplay();
