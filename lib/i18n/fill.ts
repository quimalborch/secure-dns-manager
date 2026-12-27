/** Puts a name into a text that has a {name} placeholder. */
export const fill = (text: string, name: string) => text.replaceAll("{name}", () => name)
