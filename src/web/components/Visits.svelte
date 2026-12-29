<script lang="ts">
  import type { OwnerPlace, Visit } from "../../shared/place";
  import { todayInRome } from "../../shared/recency";
  import { ownerApi } from "../api";
  import { formatDate } from "../labels";
  import PhotoUpload from "./PhotoUpload.svelte";

  interface Props {
    place: OwnerPlace;
    onchanged: () => Promise<void>;
  }
  let { place, onchanged }: Props = $props();

  let editingId = $state<string | null>(null);
  let visitedOn = $state(todayInRome());
  let note = $state("");
  let error = $state("");

  const photoCount = (visit: Visit) =>
    place.photos.filter((photo) => photo.visitId === visit.id).length;

  function reset() {
    editingId = null;
    visitedOn = todayInRome();
    note = "";
  }

  function edit(visit: Visit) {
    editingId = visit.id;
    visitedOn = visit.visitedOn;
    note = visit.note;
  }

  async function attempt(action: () => Promise<unknown>) {
    error = "";
    try {
      await action();
      reset();
      await onchanged();
    } catch {
      error = "Visita non salvata. Controlla che la data non sia futura e riprova.";
    }
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const input = { visitedOn, note };
    const id = editingId;
    void attempt(() =>
      id ? ownerApi.updateVisit(id, input) : ownerApi.createVisit(place.id, input),
    );
  }

  function remove(visit: Visit) {
    if (confirm(`Eliminare la visita del ${formatDate(visit.visitedOn)}? Le foto restano.`)) {
      void attempt(() => ownerApi.deleteVisit(visit.id));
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
  <form onsubmit={submit}>
    <label>
      Data della visita
      <input type="date" required bind:value={visitedOn} />
    </label>
    <label>
      Nota della visita
      <textarea rows="2" maxlength="5000" bind:value={note}></textarea>
    </label>
    <p class="error" role="alert">{error}</p>
    <div class="actions">
      <button>{editingId ? "Salva visita" : "Aggiungi visita"}</button>
      {#if editingId}<button type="button" onclick={reset}>Annulla</button>{/if}
    </div>
  </form>
</section>
