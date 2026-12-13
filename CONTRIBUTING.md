# Contributing to Salon Studio Pro

Start with the task the salon owner was trying to complete. For example, if a discount changed a bill unexpectedly, include the sample service, menu price, discount and expected total. Use **Willow & Co.** in a separate browser profile.

For a security concern, follow the [private reporting instructions](SECURITY.md). Keep client names, real screenshots, exported records and credentials out of issues and pull requests.

## Making a change

1. Follow the [local setup](README.md#run-locally). Reproduce the issue with fictional records and write a test that fails for the original behaviour.
2. Keep service maths in [pricingCalculations.js](src/utils/pricingCalculations.js). Work out the expected result independently. Route saved records through [dataAccess.js](src/services/dataAccess.js).
3. Use the [shared controls](src/components/kit/) and [interface guidelines](docs/DESIGN-SYSTEM.md). Check keyboard navigation, narrow screens and both themes.
4. Run the relevant [verification steps](docs/VERIFICATION.md). For checkout changes, include a sale with the network disconnected and confirm the receipt survives a reload.

## Review checklist

- Describe what changed for the person using the app and list the checks you ran.
- Explain any effect on existing records, exported files or offline use. Include a recovery plan for changes to saved data.
- Discuss new dependencies, migrations and changes to costing assumptions with the maintainer before implementation.
- Review generated code and describe contributions accurately. Respect the [project’s ownership terms](README.md#project-ownership).
