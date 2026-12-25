# Calculator

A keyboard- and mouse-friendly calculator built with plain HTML, CSS and JavaScript. No libraries, no `eval()`.

## Features
- Digits 0-9, decimal point, `+ − × ÷`, equals, clear (C) and backspace (⌫)
- Operator chaining without resetting, with correct precedence (`5 + 3 × 2 = 11`)
- Division by zero shows an error instead of breaking
- Floating-point clean-up (`0.1 + 0.2 = 0.3`)
- Full keyboard support: digits, `+ - * /`, `Enter`, `Backspace`, `Esc`
- Button layout with CSS Grid, responsive down to small phones

## Run it
Open `index.html` in a browser.

## What I learned
- Building a small state object and re-rendering from it
- Evaluating an expression by hand (two passes for precedence)
- CSS Grid, custom properties and `:focus-visible`