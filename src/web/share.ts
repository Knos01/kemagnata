/** Open the share menu of the device, or copy where there is none. Returns what to tell. */
export async function shareLink(title: string, url: string): Promise<string> {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return "";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return ""; // Closed.
    }
  }
  await navigator.clipboard.writeText(url);
  return "Link copiato.";
}
