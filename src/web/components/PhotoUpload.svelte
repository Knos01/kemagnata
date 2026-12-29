<script lang="ts">
  import { ownerApi } from "../api";
  import { preparePhoto } from "../photo";

  interface Props {
    placeId: string;
    visitId: string | null;
    onchanged: () => Promise<void>;
  }
  let { placeId, visitId, onchanged }: Props = $props();
  let message = $state("");
  let busy = $state(false);

  async function upload(input: HTMLInputElement) {
    const files = [...(input.files ?? [])];
    const failed: string[] = [];
    busy = true;
    for (const [index, file] of files.entries()) {
      message = `Carico la foto ${index + 1} di ${files.length}`;
      try {
        await ownerApi.createPhoto(placeId, visitId, await preparePhoto(file));
      } catch {
        failed.push(file.name);
      }
    }
    busy = false;
    input.value = "";
    message = failed.length > 0 ? `Non caricate: ${failed.join(", ")}. Prova in formato JPEG.` : "";
    await onchanged();
  }
</script>

<label class="upload">
  {visitId ? "Aggiungi foto di questa visita" : "Aggiungi foto"}
  <input
    type="file"
    accept="image/*"
    multiple
    disabled={busy}
    onchange={(event) => upload(event.currentTarget)}
  />
</label>
{#if !visitId}<p class="hint">Solo cibo e locale: niente persone riconoscibili.</p>{/if}
<p class="hint" role="status">{message}</p>
