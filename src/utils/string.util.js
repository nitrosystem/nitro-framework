// trim("  a b ") -> "a b". Converts the value to text first (trim(null) -> "null");
// not affected by legacy scripts that replace String.prototype.trim.
export const trim = (s) => String(s).replace(/^\s+|\s+$/g, '')

// startsWith with a start position: startsWith("a + b", "+", 2) -> true
// (the native method takes a position too, but some legacy page scripts replace it with a one-argument version)
export const startsWith = (text, prefix, position = 0) => text.slice(position, position + prefix.length) === prefix
