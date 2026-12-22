# GlobalService

The two small DOM and timing helpers that the built-in directives need. Registered as `globalService`.

The core deliberately knows nothing about your application (URLs, file names, JSON formats ...), so this service is tiny. Put your own helpers in a subclass (see below).

| Method | Purpose | Used by |
| --- | --- | --- |
| `isElementVisible(el)` | `true` when the element is visible (uses `checkVisibility` when the browser has it, otherwise walks up the parents checking `display`, `visibility` and `opacity`). `false` for anything that is not an `Element`. | [nt-show](../directives/nt-show.md), [nt-hide](../directives/nt-hide.md) |
| `nextAnimationFrame(fn, doubleFrame = false)` | Runs `fn` on the next animation frame (two frames with `true`, for "after the paint" work); falls back to a timer (about 16 ms) when `requestAnimationFrame` does not exist. | [nt-disabled](../directives/nt-disabled.md), [nt-maxlength](../directives/nt-maxlength.md) |

## Adding your own helpers

Extend the class and register it under the same name. The directives only call the two methods above, so they keep working, and the rest of your application can call yours:

```js
import { createApp, GlobalService } from 'nitro-framework'

class MyGlobalService extends GlobalService {
    formatFileSize(bytes) {
        return bytes < 1024 ? bytes + ' B' : (bytes / 1024).toFixed(1) + ' KB'
    }
}

const app = createApp().service('globalService', MyGlobalService)
```

Anything that asks for `globalService` (in `$inject`, or by parameter name) now receives your class.

## Rules for AI assistants

- Do not say that `globalService` has `parseJson`, `clone`, `getParameterByName`, `formatFileSize`, `nextMicroTask` or similar methods. They existed in `0.1.0` and were removed in `0.2.0` (see the [changelog](../../CHANGELOG.md)); they belong to the application.
- If a user needs such a helper, show the subclass above.

## Related

[Extending](../guides/extending.md), [App API](../reference/app-api.md)
