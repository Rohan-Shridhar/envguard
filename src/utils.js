/**
 * Parses a .env file content into a JavaScript object
 * Handles quoted values and comments
 */
export function parseEnv(content) {
  const env = {};
  const lines = content.split(/\r?\n/);

  for (const line of lines) {
    const trimmedLine = line.trim();

    // Ignore empty lines and comments
    if (!trimmedLine || trimmedLine.startsWith("#")) {
      continue;
    }

    const firstEqualIndex = trimmedLine.indexOf("=");
    if (firstEqualIndex === -1) continue;

    let key = trimmedLine.substring(0, firstEqualIndex).trim();
    let value = trimmedLine.substring(firstEqualIndex + 1).trim();

    // Handle optional quotes around keys
    if (
      (key.startsWith('"') && key.endsWith('"')) ||
      (key.startsWith("'") && key.endsWith("'"))
    ) {
      key = key.substring(1, key.length - 1);
    }

    value = stripInlineComment(value);

    const isQuotedValue =
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"));

    // Handle optional quotes around values
    if (isQuotedValue) {
      value = value.substring(1, value.length - 1);
    }

    if (key) {
      env[key] = value;
    }
  }

  return env;
}

/**
 * Removes an inline comment outside quoted spans.
 */
function stripInlineComment(value) {
  let quote = null;

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];

    if (character === '"' || character === "'") {
      if (quote === character) {
        quote = null;
      } else if (quote === null && (index === 0 || /\s/.test(value[index - 1]))) {
        quote = character;
      }
      continue;
    }

    if (
      character === "#" &&
      quote === null &&
      (index === 0 || /\s/.test(value[index - 1]))
    ) {
      return value.substring(0, index).trimEnd();
    }
  }

  return value;
}

