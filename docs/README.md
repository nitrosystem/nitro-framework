# Nitro Framework documentation

Nitro Framework is a small reactive framework for HTML pages: directives (`nt-*` attributes), `{{ }}` interpolation, a safe expression language, dependency injection and automatic updates when your data changes. It reads like AngularJS 1.x but it is a different, much smaller engine (the core is about 8 KB gzipped; you import it and add only the optional modules a page needs; no dependencies, no build step). It is the client-side runtime of Business Engine.

**Status:** version 0.4.0 (pre-1.0, the API may still change).

## Start here

| If you want to... | Read |
| --- | --- |
| Build your first page | [Getting started](getting-started.md) |
| Look up a directive | [Directives](directives/README.md) |
| Know what an expression can contain | [Expressions](reference/expressions.md) |
| Understand updates and what is detected | [Reactivity](concepts/reactivity.md) |
| Choose imports and keep a page small | [Modules](guides/modules.md) |
| Fix something that does not work | [Troubleshooting](guides/troubleshooting.md) |
| Add your own directive, filter or service | [Extending](guides/extending.md), [Writing directives](guides/writing-directives.md), [Writing components](guides/writing-components.md) |
| Convert AngularJS code | [Coming from AngularJS](guides/from-angularjs.md) |
| Answer users as an AI assistant | [AI guide](ai-guide.md) |

## Concepts

- [Reactivity](concepts/reactivity.md)
- [Interpolation: `{{ }}`](concepts/interpolation.md)
- [App, contexts and lifecycle](concepts/app-and-lifecycle.md)
- [Components](concepts/components.md)
- [Dependency injection](concepts/dependency-injection.md)

## Reference

- [Directives](directives/README.md) (one page each: [nt-text](directives/nt-text.md), [nt-html](directives/nt-html.md), [nt-compile](directives/nt-compile.md), [nt-date](directives/nt-date.md), [nt-link](directives/nt-link.md), [nt-class](directives/nt-class.md), [nt-style](directives/nt-style.md), [nt-show](directives/nt-show.md), [nt-hide](directives/nt-hide.md), [nt-if](directives/nt-if.md), [nt-for](directives/nt-for.md), [nt-model](directives/nt-model.md), [nt-disabled](directives/nt-disabled.md), [nt-readonly](directives/nt-readonly.md), [nt-maxlength](directives/nt-maxlength.md), [nt-click](directives/nt-click.md), [nt-change](directives/nt-change.md))
- [Expressions](reference/expressions.md)
- [NitroApp API](reference/app-api.md)
- Services: [ExpressionService](services/expression-service.md), [DateService](services/date-service.md) (module `date`), [HtmlSanitizer](services/html-sanitizer-service.md) (module `html`)

## Guides

- [Modules and imports](guides/modules.md)
- [Troubleshooting](guides/troubleshooting.md)
- [Extending the framework](guides/extending.md)
- [Writing directives](guides/writing-directives.md)
- [Writing components](guides/writing-components.md)
- [Security](guides/security.md)
- [Compatibility](guides/compatibility.md)
- [Coming from AngularJS](guides/from-angularjs.md)
- [Build and distribution](guides/distribution.md)

## For tools and AI assistants

| File | Purpose |
| --- | --- |
| [`cheatsheet-api.md`](cheatsheet-api.md) | **Second small page** (about 6 KB): services (`expressionService`, `dateService`, ...), the `app` API, and directive and component skeletons. |
| [`cheatsheet.md`](cheatsheet.md) | **One small page** (about 6 KB): all directives, the rules and a complete example. Give this to an AI first. |
| [`llms.txt`](../llms.txt) | Index of every page with a one-line description and its raw URL. Read this first. |
| [`llms-full.txt`](../llms-full.txt) | All documentation in one file (generated). |
| [`api.json`](api.json) | Machine-readable list of directives, options, services, functions, app methods and what does **not** exist. Checked against the code by the tests. |
| [`ai-guide.md`](ai-guide.md) | Rules for answering users correctly. |

## Versions

Pages in `main` describe the latest code. For a released version read the same path under its git tag, for example `https://github.com/nitrosystem/nitro-framework/blob/v0.4.0/docs/README.md`. Raw files: `https://raw.githubusercontent.com/nitrosystem/nitro-framework/<tag-or-main>/docs/<path>`.

## Quality

Every example in these pages (Template / Scope / Result) is executed by the test suite, `api.json` is compared with the real registrations, and every link is checked. A page that says something the code does not do fails `npm test`.
