/** The Creative Commons license named by its address in a line about rights: "CC BY 3.0". */
export function licenseIn(rights = "") {
  const found = /https:\/\/creativecommons\.org\/licenses\/([a-z-]+)\/([\d.]+)\/?/.exec(rights);
  return found ? { url: found[0], name: `CC ${found[1].toUpperCase()} ${found[2]}` } : undefined;
}
