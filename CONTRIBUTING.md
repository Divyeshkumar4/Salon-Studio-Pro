# Contributing

Start with [local setup](README.md#run-locally). Use a disposable browser profile and the sample menu. Please keep client records, staff details, exported reports and credentials out of examples.

## Before making a change

Describe the salon workflow and the result you expect. For a calculation, include the inputs and work out the expected result independently. For a save or recovery problem, say what was open, which device was offline and what survived a reload.

Keep calculations in [pricingCalculations.js](src/utils/pricingCalculations.js) and route workspace persistence through [dataAccess.js](src/services/dataAccess.js). A new screen should use the shared [interface components](src/components/kit/) and [theme tokens](src/index.css).

## Before review

- Add a regression test that distinguishes the old and new behaviour. Preserve existing calculations, saved records and intentional empty lists.
- Run the [verification steps](docs/VERIFICATION.md) that cover your change. Include the command results and any gaps in the pull request.
- For interface changes, check both themes, narrow widths and keyboard navigation. Use the sample workspace for screenshots.
- Explain any new dependency, schema change, migration or effect on exported files. Include a recovery plan if existing data could change.

AI-assisted contributions are welcome. Review generated changes, verify them against the application and describe the work accurately. Use the [private reporting process](SECURITY.md) for security issues.
