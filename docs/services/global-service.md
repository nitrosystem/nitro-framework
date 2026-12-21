# GlobalService

Small framework-independent helpers. Registered as `globalService`. Directives use some of them; they are available to your code too.

| Method | Purpose |
| --- | --- |
| `getParameterByName(name, url?)` | Value of a URL parameter, in three steps: (1) the query string of the **current page**; (2) `?name=` / `&name=` in `url` (default: the current URL), matched case-insensitively; (3) the friendly form `/name/value/` in the **current page's** path (the value is lower-cased). `url` is used only by step 2. Returns `null` when nothing is found. |
| `parseJson(text)` | `JSON.parse` that returns `undefined` instead of throwing. |
| `parseJsonItems(items)` | Goes through objects and arrays and turns strings that contain JSON into values. **Modifies objects in place.** |
| `parseInlineOptions(text)` | Reads an AngularJS-style options text: `"{a:1, b:'x, y', c:{d:true}}"` gives an object. |
| `clone(obj)` | Deep clone (`structuredClone`, or JSON when it is not available). |
| `formatFileSize(bytes, decimals = 2)` | `1536` gives `'1.5 KB'`. `0` or empty gives `'0 B'`. |
| `getFileNameFromUrl(path, { withExtension })` | File name of a path or URL, query and hash removed, URL-decoded. |
| `getFileExtension(path)` | Lower-case extension without the dot, or `''`. |
| `isElementVisible(el)` | `true` when the element is visible (uses `checkVisibility` when the browser has it). |
| `nextMicroTask(fn)` | Runs `fn` in the next microtask. |
| `nextMacroTask(fn)` | Runs `fn` in the next macrotask. |
| `nextAnimationFrame(fn, doubleFrame = false)` | Runs `fn` on the next animation frame (two frames with `true`); falls back to a timer. |
| `nextIdle(fn, options)` | Runs `fn` when the browser is idle (`requestIdleCallback`, or a timer). |

```js
const gs = app._services.globalService
gs.formatFileSize(1536)                       // '1.5 KB'
gs.getFileNameFromUrl('/files/report.pdf?v=2') // 'report.pdf'
gs.getFileExtension('/files/Report.PDF')      // 'pdf'
```

## Related

[App API](../reference/app-api.md)
