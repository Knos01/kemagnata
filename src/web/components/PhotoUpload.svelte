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
    // The owner may open another place while the photos are still travelling.
    const target = { placeId, visitId };
    const files = [...(input.files ?? [])];
    const failed: string[] = [];
    busy = true;
    for (const [index, file] of files.entries()) {
      message = `Carico la foto ${index + 1} di ${files.length}`;
      try {
        await ownerApi.createPhoto(target.placeId, target.visitId, await preparePhoto(file));
      } catch {
        failed.push(file.name);
      }
    }
    busy = false;
    input.value = "";
    message =
      failed.length > 0
        ? `Non caricate: ${failed.join(", ")}. Controlla la connessione o prova in formato JPEG.`
        : "";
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
