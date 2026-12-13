
/*
==================================================
SCIENTIFIC CALCULATOR
M04 - STANDARD CALCULATION ENGINE
==================================================

M04.2 - Expression Tokenizer
M04.3 - Recursive Descent Parser
M04.4 - Calculator Button Integration

Technologies:
HTML, CSS and JavaScript

Security:
No eval() or Function() is used.
*/


// ==================================================
// M04.2 - EXPRESSION TOKENIZER
// ==================================================

/*
Purpose:
Convert a mathematical expression into tokens.

Example:
"5 + 3 * 2"

Result:
[5, "+", 3, "*", 2]
*/


function tokenize(expression) {

    // Validate input.
    if (typeof expression !== "string") {
        throw new Error("Expression must be a string");
    }

    const tokens = [];

    let position = 0;


    // Read the expression character by character.
    while (position < expression.length) {

        const char = expression[position];


        // 1. Ignore whitespace.
        if (/\s/.test(char)) {

            position++;

            continue;

        }


        // 2. Identify numbers.
        if (/[0-9.]/.test(char)) {

            let number = "";

            let decimalCount = 0;


            while (
                position < expression.length &&
                /[0-9.]/.test(expression[position])
            ) {

                const currentChar = expression[position];

                if (currentChar === ".") {

                    decimalCount++;

                }

                if (decimalCount > 1) {

                    throw new Error("Invalid decimal number");

                }

                number += currentChar;

                position++;

            }


            // Reject a decimal point without digits.
            if (number === ".") {

                throw new Error("Invalid number");

            }


            // Support scientific notation, such as 1e-7.
            if (/[eE]/.test(expression[position] || "")) {

                number += expression[position];

                position++;


                if (
                    expression[position] === "+" ||
                    expression[position] === "-"
                ) {

                    number += expression[position];

                    position++;

                }


                if (!/[0-9]/.test(expression[position] || "")) {

                    throw new Error("Invalid exponent");

                }


                while (
                    position < expression.length &&
                    /[0-9]/.test(expression[position])
                ) {

                    number += expression[position];

                    position++;

                }

            }


            const numericValue = Number(number);


            if (!Number.isFinite(numericValue)) {

                throw new Error("Invalid number");

            }


            tokens.push(numericValue);

            continue;

        }


        // 3. Identify mathematical operators.
        if (["+", "-", "*", "/"].includes(char)) {

            tokens.push(char);

            position++;

            continue;

        }


        // 4. Identify parentheses.
        if (char === "(" || char === ")") {

            tokens.push(char);

            position++;

            continue;

        }


        // 5. Reject unsupported characters.
        throw new Error(`Invalid character: ${char}`);

    }


    return tokens;

}



// ==================================================
// M04.3 - RECURSIVE DESCENT PARSER
// ==================================================

/*
Purpose:
Evaluate mathematical expressions safely.

Mathematical precedence:

1. Parentheses
2. Multiplication and division
3. Addition and subtraction
*/


function parse(tokens) {

    let position = 0;


    // Read the current token.
    function currentToken() {

        return tokens[position];

    }


    // Move to the next token.
    function consume() {

        return tokens[position++];

    }


    // Check whether all tokens are processed.
    function isAtEnd() {

        return position >= tokens.length;

    }


    // ----------------------------------------------
    // 1. EXPRESSION
    // Handles addition and subtraction.
    // ----------------------------------------------

    function parseExpression() {

        let result = parseTerm();


        while (
            currentToken() === "+" ||
            currentToken() === "-"
        ) {

            const operator = consume();

            const right = parseTerm();


            if (operator === "+") {

                result += right;

            } else {

                result -= right;

            }

        }


        return result;

    }


    // ----------------------------------------------
    // 2. TERM
    // Handles multiplication and division.
    // ----------------------------------------------

    function parseTerm() {

        let result = parseFactor();


        while (
            currentToken() === "*" ||
            currentToken() === "/"
        ) {

            const operator = consume();

            const right = parseFactor();


            if (operator === "*") {

                result *= right;

            } else {

                if (right === 0) {

                    throw new Error("Division by zero");

                }

                result /= right;

            }

        }


        return result;

    }


    // ----------------------------------------------
    // 3. FACTOR
    // Handles numbers, parentheses and signs.
    // ----------------------------------------------

    function parseFactor() {

        const token = currentToken();


        // Handle positive signs.
        if (token === "+") {

            consume();

            return parseFactor();

        }


        // Handle negative signs.
        if (token === "-") {

            consume();

            return -parseFactor();

        }


        // Handle parentheses.
        if (token === "(") {

            consume();

            const result = parseExpression();


            if (currentToken() !== ")") {

                throw new Error("Missing closing parenthesis");

            }


            consume();

            return result;

        }


        // Handle numeric values.
        if (
            typeof token === "number" &&
            Number.isFinite(token)
        ) {

            consume();

            return token;

        }


        // Reject unexpected tokens.
        throw new Error("Invalid mathematical expression");

    }


    // ----------------------------------------------
    // 4. START PARSING
    // ----------------------------------------------

    if (tokens.length === 0) {

        throw new Error("Empty expression");

    }


    const result = parseExpression();


    // Ensure all tokens were processed.
    if (!isAtEnd()) {

        throw new Error("Unexpected token");

    }


    // Ensure the result is valid.
    if (!Number.isFinite(result)) {

        throw new Error("Invalid calculation result");

    }


    return result;

}



// ==================================================
// M04.4 - CALCULATOR STATE
// ==================================================

/*
Purpose:
Store the current calculator information.
*/


const calculatorState = {

    expression: "",

    result: 0,

    justCalculated: false,

    error: false

};



// ==================================================
// 1. HTML ELEMENT REFERENCES
// ==================================================


const expressionDisplay =
    document.getElementById("expression");

const resultDisplay =
    document.getElementById("result");

const calculatorPanel =
    document.querySelector(".calculator-panel");


// Ensure the required HTML elements exist.
if (
    !expressionDisplay ||
    !resultDisplay ||
    !calculatorPanel
) {

    throw new Error("Calculator HTML elements were not found");

}



// ==================================================
// 2. FORMAT CALCULATION RESULTS
// ==================================================


function formatResult(value) {

    if (!Number.isFinite(value)) {

        throw new Error("Invalid result");

    }


    // Avoid negative zero.
    if (Object.is(value, -0)) {

        return "0";

    }


    // Reduce unnecessary floating-point digits.
    return Number(value.toPrecision(12)).toString();

}



// ==================================================
// 3. UPDATE CALCULATOR DISPLAY
// ==================================================


function updateDisplay() {

    expressionDisplay.textContent =
        calculatorState.expression || "0";


    resultDisplay.textContent =
        calculatorState.error
            ? "Error"
            : formatResult(calculatorState.result);

}



// ==================================================
// 4. HANDLE NUMBER INPUT
// ==================================================


function inputNumber(value) {

    if (calculatorState.justCalculated) {

        calculatorState.expression = "";

        calculatorState.justCalculated = false;

    }


    calculatorState.error = false;


    // Start multiplication after a closing parenthesis.
    if (calculatorState.expression.endsWith(")")) {

        calculatorState.expression += "*";

    }


    calculatorState.expression += value;


    updateDisplay();

}



// ==================================================
// 5. HANDLE OPERATOR INPUT
// ==================================================


function inputOperator(operator) {

    calculatorState.error = false;


    // Continue using the previous result.
    if (calculatorState.justCalculated) {

        calculatorState.expression =
            formatResult(calculatorState.result);

        calculatorState.justCalculated = false;

    }


    const expression = calculatorState.expression;


    // Allow a negative number at the beginning.
    if (expression === "") {

        if (operator === "-") {

            calculatorState.expression = "-";

        }

        updateDisplay();

        return;

    }


    const lastCharacter = expression.slice(-1);


    // Handle an existing operator.
    if (["+", "-", "*", "/"].includes(lastCharacter)) {

        // Allow a negative number after another operator.
        if (operator === "-" && lastCharacter !== "-") {

            calculatorState.expression += "-";

        } else {

            calculatorState.expression =
                expression.slice(0, -1) + operator;

        }

    }

    // Allow unary signs after opening parentheses.
    else if (lastCharacter === "(") {

        if (operator === "+" || operator === "-") {

            calculatorState.expression += operator;

        }

    }

    else {

        calculatorState.expression += operator;

    }


    updateDisplay();

}



// ==================================================
// 6. HANDLE DECIMAL INPUT
// ==================================================


function inputDecimal() {

    if (calculatorState.justCalculated) {

        calculatorState.expression = "";

        calculatorState.justCalculated = false;

    }


    calculatorState.error = false;


    const expression = calculatorState.expression;


    // Prevent decimal input after a closing parenthesis.
    if (expression.endsWith(")")) {

        return;

    }


    // Find the beginning of the current number.
    const lastOperator = Math.max(
        expression.lastIndexOf("+"),
        expression.lastIndexOf("-"),
        expression.lastIndexOf("*"),
        expression.lastIndexOf("/"),
        expression.lastIndexOf("(")
    );


    const currentNumber =
        expression.slice(lastOperator + 1);


    // Prevent multiple decimal points.
    if (currentNumber.includes(".")) {

        return;

    }


    // Add zero before a decimal point when necessary.
    calculatorState.expression +=
        currentNumber === "" ? "0." : ".";


    updateDisplay();

}



// ==================================================
// 7. CLEAR CALCULATOR
// ==================================================


function clearCalculator() {

    calculatorState.expression = "";

    calculatorState.result = 0;

    calculatorState.justCalculated = false;

    calculatorState.error = false;


    updateDisplay();

}



// ==================================================
// 8. DELETE LAST CHARACTER
// ==================================================


function deleteLastCharacter() {

    if (calculatorState.justCalculated) {

        calculatorState.expression =
            formatResult(calculatorState.result);

        calculatorState.justCalculated = false;

    }


    calculatorState.error = false;


    calculatorState.expression =
        calculatorState.expression.slice(0, -1);


    updateDisplay();

}



// ==================================================
// 9. HANDLE PERCENTAGE
// ==================================================


function inputPercent() {

    if (calculatorState.justCalculated) {

        calculatorState.expression =
            formatResult(calculatorState.result);

        calculatorState.justCalculated = false;

    }


    calculatorState.error = false;


    const expression = calculatorState.expression;


    // Find the last entered number.
    const match = expression.match(
        /(\d+(?:\.\d*)?|\.\d+)$/
    );


    if (!match) {

        return;

    }


    const percentage = Number(match[0]) / 100;


    calculatorState.expression =
        expression.slice(0, -match[0].length) +
        String(percentage);


    updateDisplay();

}



// ==================================================
// 10. HANDLE POSITIVE / NEGATIVE SIGN
// ==================================================


function toggleSign() {

    if (calculatorState.justCalculated) {

        calculatorState.expression =
            formatResult(calculatorState.result);

        calculatorState.justCalculated = false;

    }


    calculatorState.error = false;


    const expression = calculatorState.expression;


    // Find the last entered number.
    const match = expression.match(
        /(\d+(?:\.\d*)?|\.\d+)$/
    );


    if (!match) {

        if (expression === "") {

            calculatorState.expression = "-";

        }

        updateDisplay();

        return;

    }


    const number = match[0];

    const numberStart =
        expression.length - number.length;


    const prefix = expression.slice(0, numberStart);


    // Check whether the previous minus is unary.
    if (prefix.endsWith("-")) {

        const beforeMinus =
            prefix.slice(0, -1).slice(-1);


        if (
            beforeMinus === "" ||
            ["+", "-", "*", "/", "("].includes(beforeMinus)
        ) {

            calculatorState.expression =
                prefix.slice(0, -1) + number;

            updateDisplay();

            return;

        }

    }


    // Add a negative sign.
    calculatorState.expression =
        prefix + "-" + number;


    updateDisplay();

}



// ==================================================
// 11. HANDLE PARENTHESES
// ==================================================


function inputParenthesis(value) {

    if (
        calculatorState.justCalculated &&
        value === "("
    ) {

        calculatorState.expression = "";

        calculatorState.justCalculated = false;

    }


    calculatorState.error = false;


    // Add multiplication before an opening parenthesis
    // when the previous character is a number or ')'.
    if (value === "(") {

        const lastCharacter =
            calculatorState.expression.slice(-1);


        if (
            /[0-9)]/.test(lastCharacter)
        ) {

            calculatorState.expression += "*";

        }

    }


    calculatorState.expression += value;


    updateDisplay();

}



// ==================================================
// 12. CALCULATE EXPRESSION
// ==================================================


function calculate() {

    const expression = calculatorState.expression;


    if (!expression) {

        return;

    }


    try {

        // Step 1: Convert expression into tokens.
        const tokens = tokenize(expression);


        // Step 2: Evaluate tokens.
        const calculatedValue = parse(tokens);


        // Step 3: Validate and store the result.
        if (!Number.isFinite(calculatedValue)) {

            throw new Error("Invalid result");

        }


        calculatorState.result = calculatedValue;

        calculatorState.error = false;

        calculatorState.justCalculated = true;


        updateDisplay();


    } catch (error) {

        calculatorState.error = true;

        updateDisplay();


        console.error(
            "Calculation error:",
            error.message
        );

    }

}



// ==================================================
// 13. SCIENTIFIC BUTTON PLACEHOLDERS
// ==================================================

/*
Scientific functions will be implemented in M05.

For now, parentheses are supported.
*/


function handleScientificButton(value) {

    switch (value) {

        case "open-parenthesis":

            inputParenthesis("(");

            break;


        case "close-parenthesis":

            inputParenthesis(")");

            break;


        default:

            console.info(
                `Scientific function "${value}" is reserved for M05.`
            );

            break;

    }

}



// ==================================================
// 14. CALCULATOR BUTTON EVENT LISTENER
// ==================================================

/*
Event delegation:
One event listener handles all calculator buttons.
*/


calculatorPanel.addEventListener("click", function(event) {

    const button = event.target.closest(
        "button[data-action]"
    );


    if (!button || !calculatorPanel.contains(button)) {

        return;

    }


    const action = button.dataset.action;

    const value = button.dataset.value;


    switch (action) {

        case "number":

            inputNumber(value);

            break;


        case "operator":

            inputOperator(value);

            break;


        case "decimal":

            inputDecimal();

            break;


        case "clear":

            clearCalculator();

            break;


        case "delete":

            deleteLastCharacter();

            break;


        case "percent":

            inputPercent();

            break;


        case "sign":

            toggleSign();

            break;


        case "calculate":

            calculate();

            break;


        case "scientific":

            handleScientificButton(value);

            break;


        default:

            console.warn(
                `Unknown calculator action: ${action}`
            );

            break;

    }

});



// ==================================================
// 15. INITIALIZE CALCULATOR
// ==================================================


function initializeCalculator() {

    clearCalculator();

    console.log("Calculator initialized successfully.");

}


initializeCalculator();


// ==================================================
// END OF M04 CALCULATION ENGINE
// ==================================================
