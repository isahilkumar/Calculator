# Calculator

A modern, responsive browser-based calculator built with **HTML5**, **CSS3**, and **Vanilla JavaScript**. Designed with a frosted-glass dark UI, CSS Grid button layout, tactile keycap styling, and keyboard support—without using `eval()`.

## Features

- **Dual-Line Display**: Shows the pending/completed expression above the main input and result display, with automatic font scaling for long numbers.
- **Basic Arithmetic**: Supports addition (`+`), subtraction (`−`), multiplication (`×`), and division (`÷`) using `parseFloat()` and a `switch` statement.
- **Sequential Operator Chaining**: Chain operations naturally (e.g., `5 + 3 × 2 =` evaluates sequentially to `16`) or continue calculating from the previous result without resetting.
- **Clear & Backspace**: `C` resets the calculator state and display; `⌫` removes the last entered digit or clears a pending operator.
- **Division-by-Zero Protection**: Displays a clear `"Cannot divide by zero"` error state instead of crashing or showing `Infinity`, and recovers cleanly on `C`, `⌫`, or a new digit.
- **CSS Grid Layout**: 4-column responsive grid (`grid-template-columns: repeat(4, 1fr)`) with two-column spans for `C` and `0`.
- **Clean Event Handling**: All button interactions use `addEventListener` in JavaScript (no inline `onclick` attributes in HTML), plus full keyboard support.

## Tech Stack

- **HTML5** (`index.html`)
- **CSS3** (`styles.css` — CSS Grid, custom properties, backdrop blur, responsive media queries)
- **JavaScript (ES6+ Vanilla)** (`app.js`)

## Project Structure

```text
calculator/
├── index.html   # Semantic markup and button grid
├── styles.css   # Dark frosted-glass theme, CSS Grid layout, keycap styles
├── app.js       # Calculator state machine, arithmetic logic, and event listeners
└── README.md    # Project documentation
```

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/isahilkumar/Calculator.git
   cd Calculator
   ```
2. Open `index.html` directly in any modern web browser, or serve the folder locally:
   ```bash
   npx serve .
   ```

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `0`–`9`, `.` | Enter digits and decimal point |
| `+`, `-`, `*`, `/` | Add, subtract, multiply, divide |
| `Enter` or `=` | Evaluate expression |
| `Backspace` | Delete last character |
| `Escape` or `C` | Clear all |
