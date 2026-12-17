# Tech.Care Patient Dashboard

A responsive front-end implementation of the Coalition Technologies patient dashboard skills test.

## Tech stack
- HTML5
- CSS3 (Grid, Flexbox, responsive media queries)
- Vanilla JavaScript (ES6+)
- Fetch API
- Chart.js

## Run locally
1. Open this folder in Visual Studio Code.
2. Start a local development server. If you have the VS Code Live Server extension, right-click `index.html` and choose **Open with Live Server**.
3. Alternatively, open a terminal in this folder and run:
   ```bash
   python -m http.server 8000
   ```
4. Visit `http://localhost:8000`.

## API integration
The app makes a GET request to the Coalition Technologies patient endpoint using the assessment's Basic Authentication credentials, then filters the response to display Jessica Taylor only.

The API credentials are the public test credentials supplied for this skills assessment. Do not reuse this pattern with private production credentials in a public website.

## Included UI
- Patient summary panel
- Patient profile and contact information
- Blood pressure history chart (Chart.js)
- Respiratory rate, temperature, and heart rate cards
- Diagnostic list
- Lab results
- Responsive desktop, tablet, and mobile layouts

## Notes
The Adobe XD share page was not available as readable page content during project generation. The layout is based on the Tech.Care patient-dashboard structure described in the assessment and should be visually checked against the XD reference before final submission.
