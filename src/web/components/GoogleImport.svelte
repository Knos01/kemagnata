<script lang="ts">
  import { onDestroy } from "svelte";
  import type { OwnerPlace, Verdict } from "../../shared/place";
  import { explain, ownerApi } from "../api";
  import { focusHeading } from "../focus";
  import { alreadyThere, readExport, type Candidate } from "../google-reviews";
  import { cityAndCountry, VERDICT_LABELS } from "../labels";
  import { countPlaces } from "../passport";

  interface Props {
    known: OwnerPlace[];
    /** The page may already be closed when the answer arrives. */
    onimported: (googleKeys: string[], isOpen: () => boolean) => Promise<void>;
    /** Some places may have been added: read the list again. */
    onfailed: () => Promise<void>;
    onedited: (hasUnsavedEdits: boolean) => void;
    oncancel: () => void;
  }
  let { known, onimported, onfailed, onedited, oncancel }: Props = $props();

  type Row = Candidate & { chosen: boolean; verdict: Verdict; similarTo: string };
  let rows = $state<Row[]>([]);
  let skipped = $state.raw<string[]>([]);
  let importedBefore = $state(0);
  const sent = new Set<string>();
  let isOpen = true;
  onDestroy(() => (isOpen = false));
  let isRead = $state(false);
  let busy = $state(false);
  let error = $state("");

  const PER_REQUEST = 40; // The free plan limits the queries of one request.

  // After a failure halfway, what was already added leaves the page.
  const imported = $derived(new Set(known.map((place) => place.googleKey)));
  const remaining = $derived(rows.filter((row) => !imported.has(row.place.googleKey)));
  const alreadyImported = $derived(importedBefore + rows.length - remaining.length);
  const chosen = $derived(remaining.filter((row) => row.chosen));
  const groups = $derived([
    { title: "Da aggiungere", rows: remaining.filter((row) => row.isFood && !row.similarTo) },
    {
      title: "Forse non sono locali",
      hint: "Google non dice che tipo di posto è. Spunta quelli dove hai mangiato.",
      rows: remaining.filter((row) => !row.isFood && !row.similarTo),
    },
    {
      title: "Forse ci sono già",
      hint: "Se li spunti, vengono aggiunti come posti separati.",
      rows: remaining.filter((row) => row.similarTo),
    },
  ]);

  async function read(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    busy = true;
    error = "";
    isRead = false;
    rows = [];
    try {
      const found = await readExport(file);
      if (!found) {
        error = "In questo file non ci sono recensioni. Scegli lo zip scaricato da Google Takeout.";
        return;
      }
      const checked = found.candidates.map((candidate) => ({
        candidate,
        match: alreadyThere(candidate.place, known),
      }));
      importedBefore = checked.filter(({ match }) => match?.kind === "imported").length;
      skipped = found.skipped;
      rows = checked
        .filter(({ match }) => match?.kind !== "imported")
        .map(({ candidate, match }) => ({
          ...candidate,
          chosen: candidate.isFood && !match,
          verdict: "to_judge",
          similarTo: match?.name ?? "",
        }));
      isRead = true;
      onedited(false);
    } catch {
      error = "Non riesco a leggere questo file. Scaricalo di nuovo da Google in formato zip.";
    } finally {
      busy = false;
      input.value = ""; // The same file can be chosen again.
    }
  }

  async function add(event: SubmitEvent) {
    event.preventDefault();
    if (busy || chosen.length === 0) return;
    busy = true;
    error = "";
    const places = chosen.map(({ place, verdict }) => ({ ...$state.snapshot(place), verdict }));
    for (const { googleKey } of places) sent.add(googleKey);
    try {
      for (let from = 0; from < places.length; from += PER_REQUEST) {
        await ownerApi.importPlaces(places.slice(from, from + PER_REQUEST));
      }
      await onimported([...sent], () => isOpen);
    } catch (cause) {
      // Repeating is safe: what was already added is recognized.
      await onfailed();
      if (chosen.length === 0)
        await onimported([...sent], () => isOpen); // Only the answer was lost.
      else error = explain(cause, "Importazione non finita. Controlla la connessione e riprova.");
    } finally {
      busy = false;
    }
  }
</script>

<form class="import" onsubmit={add}>
  <button type="button" class="back" onclick={oncancel}>Tutti i posti</button>
  <h2 tabindex="-1" {@attach focusHeading}>Importa da Google</h2>
  <ol>
    <li>
      Apri <a href="https://takeout.google.com/" target="_blank" rel="noreferrer">Google Takeout</a>
      e premi "Deseleziona tutto".
    </li>
    <li>Spunta solo "Maps (i tuoi luoghi)", poi crea l'esportazione in formato zip.</li>
    <li>Google ti scrive quando è pronta. Scarica lo zip e sceglilo qui, senza aprirlo.</li>
  </ol>
  <label>
    File di Google
    <input type="file" accept=".zip,.json,.geojson" disabled={busy} onchange={read} />
  </label>
  <p class="hint">Il file resta su questo dispositivo. Vengono salvati solo i posti che scegli.</p>
  <p class="error" role="alert">{error}</p>

  <p role="status">
    {#if isRead}
      {remaining.length === 0
        ? "Non c'è niente di nuovo."
        : `Trovati ${countPlaces(remaining.length)}.`}
      {#if alreadyImported > 0}Già importati: {alreadyImported}.{/if}
    {/if}
  </p>
  {#if isRead}
    {#each groups as group (group.title)}
      {#if group.rows.length > 0}
        <fieldset disabled={busy} onchange={() => onedited(true)}>
          <legend>{group.title}</legend>
          {#if group.hint}<p class="hint">{group.hint}</p>{/if}
          <ul>
            {#each group.rows as row (row.place.googleKey)}
              <li>
                <label class="check">
                  <input type="checkbox" bind:checked={row.chosen} />
                  <strong>{row.place.name}</strong>
                </label>
                <p class="hint">
                  {[cityAndCountry(row.place), row.stars !== null && `${row.stars} su 5`]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {#if row.similarTo}<p class="hint">Assomiglia a: {row.similarTo}</p>{/if}
                {#if row.place.review}<p class="excerpt">{row.place.review}</p>{/if}
                {#if row.chosen}
                  <select aria-label={`Giudizio di ${row.place.name}`} bind:value={row.verdict}>
                    {#each Object.entries(VERDICT_LABELS) as [value, label] (value)}
                      <option {value}>{label}</option>
                    {/each}
                  </select>
                {/if}
              </li>
            {/each}
          </ul>
        </fieldset>
      {/if}
    {/each}
    {#if skipped.length > 0}
      <p class="hint">
        Senza nome o posizione, da aggiungere a mano: {skipped.join(", ")}.
      </p>
    {/if}
    {#if remaining.length > 0}
      <p class="hint">Chi ha il link vede solo i posti consigliati.</p>
      <button class="primary" disabled={busy || chosen.length === 0}>
        Aggiungi {countPlaces(chosen.length)}
      </button>
    {/if}
  {/if}
</form>
