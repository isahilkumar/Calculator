(() => {
  const displayPanel = document.querySelector('.display');
  const previousDisplay = document.getElementById('previous-display');
  const currentDisplay = document.getElementById('current-display');
  const numberButtons = document.querySelectorAll('.btn-number');
  const operatorButtons = document.querySelectorAll('.btn-operator');
  const equalsButton = document.querySelector('[data-action="equals"]');
  const clearButton = document.querySelector('[data-action="clear"]');
  const backspaceButton = document.querySelector('[data-action="backspace"]');

  const state = {
    currentInput: '0',
    previousValue: '',
    operator: null,
    justEvaluated: false,
    hasError: false,
    errorMessage: '',
    lastExpression: ''
  };

  function formatDisplayNumber(valueStr) {
    if (valueStr === '' || valueStr === null || valueStr === undefined) {
      return '';
    }

    if (valueStr.includes('e') || valueStr.includes('E')) {
      return valueStr;
    }

    const isNegative = valueStr.startsWith('-');
    const unsigned = isNegative ? valueStr.slice(1) : valueStr;
    const parts = unsigned.split('.');
    const integerPart = parts[0];
    const decimalPart = parts[1];

    const parsedInt = parseFloat(integerPart);
    const formattedInt = Number.isNaN(parsedInt)
      ? '0'
      : parsedInt.toLocaleString('en-US');

    const sign = isNegative ? '-' : '';
    if (parts.length > 1) {
      return `${sign}${formattedInt}.${decimalPart}`;
    }
    return `${sign}${formattedInt}`;
  }

  function formatResult(num) {
    if (!Number.isFinite(num)) {
      return null;
    }
    if (Object.is(num, -0)) {
      return '0';
    }
    const normalized = Math.abs(num) < 1e15
      ? parseFloat(num.toPrecision(12))
      : num;
    return String(normalized);
  }

  function calculate(leftStr, rightStr, op) {
    const left = parseFloat(leftStr);
    const right = parseFloat(rightStr);

    if (Number.isNaN(left) || Number.isNaN(right)) {
      return { error: 'Invalid input' };
    }

    let rawResult;
    switch (op) {
      case '+':
        rawResult = left + right;
        break;
      case '−':
        rawResult = left - right;
        break;
      case '×':
        rawResult = left * right;
        break;
      case '÷':
        if (right === 0) {
          return { error: 'Cannot divide by zero' };
        }
        rawResult = left / right;
        break;
      default:
        return { error: 'Unknown operator' };
    }

    const formatted = formatResult(rawResult);
    if (formatted === null) {
      return { error: 'Result out of range' };
    }
    return { value: formatted };
  }

  function clearAll() {
    state.currentInput = '0';
    state.previousValue = '';
    state.operator = null;
    state.justEvaluated = false;
    state.hasError = false;
    state.errorMessage = '';
    state.lastExpression = '';
    updateDisplay();
  }

  function setError(message) {
    state.hasError = true;
    state.errorMessage = message;
    state.currentInput = '';
    state.previousValue = '';
    state.operator = null;
    state.justEvaluated = false;
    state.lastExpression = '';
    updateDisplay();
  }

  function appendNumber(digit) {
    if (state.hasError) {
      clearAll();
    }

    if (state.justEvaluated) {
      state.currentInput = '';
      state.justEvaluated = false;
      state.lastExpression = '';
    }

    if (digit === '.') {
      if (state.currentInput === '') {
        state.currentInput = '0.';
      } else if (!state.currentInput.includes('.')) {
        state.currentInput += '.';
      }
      updateDisplay();
      return;
    }

    if (state.currentInput === '0') {
      state.currentInput = digit;
    } else {
      state.currentInput += digit;
    }

    updateDisplay();
  }

  function chooseOperator(nextOperator) {
    if (state.hasError) {
      return;
    }

    state.lastExpression = '';

    // Allow switching the pending operator before typing the next number
    if (state.currentInput === '' && state.previousValue !== '') {
      state.operator = nextOperator;
      updateDisplay();
      return;
    }

    // Chain sequential operations immediately (e.g., 5 + 3 × 2)
    if (state.previousValue !== '' && state.operator !== null && state.currentInput !== '') {
      const outcome = calculate(state.previousValue, state.currentInput, state.operator);
      if (outcome.error) {
        setError(outcome.error);
        return;
      }
      state.previousValue = outcome.value;
      state.currentInput = '';
      state.operator = nextOperator;
      state.justEvaluated = false;
      updateDisplay();
      return;
    }

    if (state.currentInput === '') {
      state.currentInput = '0';
    }

    state.previousValue = state.currentInput;
    state.currentInput = '';
    state.operator = nextOperator;
    state.justEvaluated = false;
    updateDisplay();
  }

  function evaluate() {
    if (state.hasError) {
      return;
    }

    if (state.operator === null || state.previousValue === '' || state.currentInput === '') {
      return;
    }

    const leftText = formatDisplayNumber(state.previousValue);
    const rightText = formatDisplayNumber(state.currentInput);
    const expressionText = `${leftText} ${state.operator} ${rightText} =`;

    const outcome = calculate(state.previousValue, state.currentInput, state.operator);
    if (outcome.error) {
      setError(outcome.error);
      return;
    }

    state.currentInput = outcome.value;
    state.previousValue = '';
    state.operator = null;
    state.justEvaluated = true;
    state.lastExpression = expressionText;
    updateDisplay();
  }

  function backspace() {
    if (state.hasError) {
      clearAll();
      return;
    }

    if (state.justEvaluated) {
      state.lastExpression = '';
      state.justEvaluated = false;
    }

    if (state.currentInput === '' && state.operator !== null) {
      state.currentInput = state.previousValue;
      state.previousValue = '';
      state.operator = null;
      updateDisplay();
      return;
    }

    if (state.currentInput.length > 0) {
      state.currentInput = state.currentInput.slice(0, -1);
      if (state.currentInput === '' || state.currentInput === '-') {
        state.currentInput = state.operator === null ? '0' : '';
      }
    }

    updateDisplay();
  }

  function updateDisplay() {
    if (state.hasError) {
      previousDisplay.textContent = '';
      currentDisplay.textContent = state.errorMessage;
      currentDisplay.classList.add('is-error');
      currentDisplay.classList.remove('is-long');
      if (displayPanel) {
        displayPanel.classList.add('has-error');
      }
    } else {
      currentDisplay.classList.remove('is-error');
      if (displayPanel) {
        displayPanel.classList.remove('has-error');
      }

      if (state.operator !== null && state.previousValue !== '') {
        previousDisplay.textContent = `${formatDisplayNumber(state.previousValue)} ${state.operator}`;
      } else if (state.lastExpression !== '') {
        previousDisplay.textContent = state.lastExpression;
      } else {
        previousDisplay.textContent = '';
      }

      if (state.currentInput !== '') {
        currentDisplay.textContent = formatDisplayNumber(state.currentInput);
      } else if (state.previousValue !== '') {
        currentDisplay.textContent = formatDisplayNumber(state.previousValue);
      } else {
        currentDisplay.textContent = '0';
      }

      currentDisplay.classList.toggle('is-long', currentDisplay.textContent.length > 10);
    }

    operatorButtons.forEach((button) => {
      const isActive =
        !state.hasError &&
        state.operator === button.dataset.operator &&
        state.currentInput === '';
      button.classList.toggle('is-active', isActive);
    });
  }

  // Register event listeners on all buttons (no inline onclick attributes)
  numberButtons.forEach((button) => {
    button.addEventListener('click', () => {
      appendNumber(button.dataset.number);
    });
  });

  operatorButtons.forEach((button) => {
    button.addEventListener('click', () => {
      chooseOperator(button.dataset.operator);
    });
  });

  equalsButton.addEventListener('click', evaluate);
  clearButton.addEventListener('click', clearAll);
  backspaceButton.addEventListener('click', backspace);

  function flashButton(selector) {
    const btn = document.querySelector(selector);
    if (!btn || !btn.classList) {
      return;
    }
    btn.classList.add('is-pressed');
    setTimeout(() => {
      btn.classList.remove('is-pressed');
    }, 110);
  }

  document.addEventListener('keydown', (event) => {
    const { key } = event;

    if ((key >= '0' && key <= '9') || key === '.') {
      flashButton(`[data-number="${key}"]`);
      appendNumber(key);
      return;
    }

    switch (key) {
      case '+':
        flashButton('[data-operator="+"]');
        chooseOperator('+');
        break;
      case '-':
        flashButton('[data-operator="−"]');
        chooseOperator('−');
        break;
      case '*':
        flashButton('[data-operator="×"]');
        chooseOperator('×');
        break;
      case '/':
        event.preventDefault();
        flashButton('[data-operator="÷"]');
        chooseOperator('÷');
        break;
      case 'Enter':
      case '=':
        event.preventDefault();
        flashButton('[data-action="equals"]');
        evaluate();
        break;
      case 'Backspace':
        flashButton('[data-action="backspace"]');
        backspace();
        break;
      case 'Escape':
      case 'c':
      case 'C':
        flashButton('[data-action="clear"]');
        clearAll();
        break;
      default:
        break;
    }
  });

  updateDisplay();
})();
