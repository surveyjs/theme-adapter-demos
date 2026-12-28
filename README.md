# SurveyJS Theme Adapter Demos (Bootstrap, MUI, shadcn/ui)

This repository contains demo applications that showcase **SurveyJS Theme Adapters**&mdash;a set of lightweight style mappings that allow SurveyJS components to inherit the visual language of popular UI frameworks and design systems without requiring custom CSS.

Each demo shows how to integrate a specific theme adapter into a SurveyJS application and how SurveyJS controls automatically adopt the appearance of the surrounding UI framework.

## Available Theme Adapters

This repository includes theme adapter demos for the following CSS frameworks:

- [Bootstrap](https://bootstrap-theme-adapter.demos.surveyjs.io/default/intake)
- [Material UI (MUI)](https://mui-theme-adapter.demos.surveyjs.io/intake)
- [shadcn/ui](https://shadcn-theme-adapter.demos.surveyjs.io/base-nova/intake)

Additional adapters may be added over time.

## Add a SurveyJS form to your shadcn/ui app

SurveyJS is listed in the official shadcn Registry Directory. To add a form to an existing shadcn/ui project, run:

```bash
npx shadcn@latest add @surveyjs/survey-form
```

This command installs a multi-step form and its JSON definition. It does not install Survey Creator.

The form is set up for the `base-nova` style. If your project uses another style, change one import in `survey-form.tsx`: `survey-core/themes/adapters/shadcn-<style>.css`, where `<style>` is the `style` value from your `components.json`.

- [shadcn Registry Directory](https://ui.shadcn.com/docs/directory?q=surveyjs)
- [Live demo](https://shadcn.demos.surveyjs.io)
- [Source code](https://github.com/surveyjs/surveyjs-shadcn-starter)

## What Are Theme Adapters?

SurveyJS v3.0 introduces a unified Design Tokens system based on CSS variables. Theme adapters map these design tokens to external framework-specific variables. Instead of overriding individual component styles, you install a single adapter that makes SurveyJS components automatically follow your application's existing design language.

Benefits include:

- Consistent appearance across your application
- Minimal CSS maintenance
- Easy switching between CSS frameworks
- Automatic support for future SurveyJS UI components

## Repository Structure

Each adapter has its own demo application that can be built and run independently:

- [`bootstrap`](./apps/bootstrap/)
- [`mui`](./apps/mui/)
- [`shadcn`](./apps/shadcn/)

## Getting Started

Clone the repository:

```bash
git clone https://github.com/surveyjs/theme-adapter-demos.git
cd theme-adapter-demos
```

Install dependencies. The demos are npm workspaces, so you only need to run this command once, in the repository root:

```bash
npm install
```

Navigate to a demo (`apps/bootstrap`, `apps/shadcn`, or `apps/mui`):

```bash
cd apps/shadcn
```

Start the development server:

```bash
npm run dev
```

Each demo runs on its own port:

| Demo | URL |
| --- | --- |
| `apps/bootstrap` | http://localhost:3000 |
| `apps/shadcn` | http://localhost:3001 |
| `apps/mui` | http://localhost:3002 |

## License

[MIT](./LICENSE)

## Related Resources

- [SurveyJS Website](https://surveyjs.io/)
- [SurveyJS Documentation](https://surveyjs.io/documentation)
- [What's New in SurveyJS](https://surveyjs.io/WhatsNew)
