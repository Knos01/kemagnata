<script lang="ts">
  import type { OwnerPlace, Visit } from "../../shared/place";
  import { todayInRome } from "../../shared/recency";
  import { explain, ownerApi } from "../api";
  import { formatDate } from "../labels";
  import PhotoUpload from "./PhotoUpload.svelte";

  interface Props {
    place: OwnerPlace;
    onchanged: () => Promise<void>;
    onedited: (hasUnsavedEdits: boolean) => void;
  }
  let { place, onchanged, onedited }: Props = $props();

  let editingId = $state<string | null>(null);
  let visitedOn = $state(todayInRome());
  let note = $state("");
  let error = $state("");
  let busy = $state(false);
  let dateInput: HTMLInputElement;

  const photoCount = (visit: Visit) =>
    place.photos.filter((photo) => photo.visitId === visit.id).length;

  function reset() {
    editingId = null;
    visitedOn = todayInRome();
    note = "";
    onedited(false);
  }

  function edit(visit: Visit) {
    editingId = visit.id;
    visitedOn = visit.visitedOn;
    note = visit.note;
    dateInput.scrollIntoView({ block: "center" });
    dateInput.focus({ preventScroll: true });
  }

  async function attempt(action: () => Promise<unknown>, closesForm: boolean) {
    if (busy) return;
    busy = true;
    error = "";
    try {
      await action();
      if (closesForm) reset();
      await onchanged();
    } catch (cause) {
      error = explain(cause, "Visita non salvata. Controlla data e connessione, poi riprova.");
    } finally {
      busy = false;
    }
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const input = { visitedOn, note };
    const id = editingId;
    void attempt(
      () => (id ? ownerApi.updateVisit(id, input) : ownerApi.createVisit(place.id, input)),
      true,
    );
  }

  function remove(visit: Visit) {
    if (confirm(`Eliminare la visita del ${formatDate(visit.visitedOn)}? Le foto restano.`)) {
      void attempt(() => ownerApi.deleteVisit(visit.id), visit.id === editingId);
    }
  }
</script>

<section class="private">
  <h3>Le tue visite</h3>
  <p class="hint">Date e note le vedi solo tu.</p>
  <ul>
    {#each place.visits as visit (visit.id)}
      <li>
        <strong>{formatDate(visit.visitedOn)}</strong>
        {#if photoCount(visit)}<span class="hint">{photoCount(visit)} foto</span>{/if}
        {#if visit.note}<p class="review">{visit.note}</p>{/if}
        <div class="actions">
          <button onclick={() => edit(visit)}>Correggi</button>
          <button onclick={() => remove(visit)}>Elimina visita</button>
        </div>
        <PhotoUpload placeId={place.id} visitId={visit.id} {onchanged} />
      </li>
    {/each}
  </ul>
  <form onsubmit={submit} oninput={() => onedited(true)}>
    <label>
      Data della visita
      <input type="date" required bind:value={visitedOn} bind:this={dateInput} />
    </label>
    <label>
      Nota della visita
      <textarea rows="2" maxlength="5000" bind:value={note}></textarea>
    </label>
    <p class="error" role="alert">{error}</p>
    <div class="actions">
      <button disabled={busy}>{editingId ? "Salva visita" : "Aggiungi visita"}</button>
      {#if editingId}<button type="button" onclick={reset}>Annulla</button>{/if}
    </div>
  </form>
</section>
