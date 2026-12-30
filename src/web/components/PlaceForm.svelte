<script lang="ts">
  import { onDestroy, untrack } from "svelte";
  import { parseCoordinates, type Coordinates } from "../../shared/coordinates";
  import type { OwnerPlace, PlaceInput } from "../../shared/place";
  import { explain, ownerApi } from "../api";
  import { focusHeading } from "../focus";
  import { OCCASIONS, price, VERDICT_LABELS } from "../labels";

  interface Props {
    place: OwnerPlace | null;
    known: OwnerPlace[];
    position: Coordinates | null;
    /** The form may already be closed when the answer arrives. */
    onsaved: (id: string, input: PlaceInput, isOpen: () => boolean) => Promise<void>;
    onedited: () => void;
    oncancel: () => void;
  }
  let { place, known, position = $bindable(), onsaved, onedited, oncancel }: Props = $props();

  type Fields = Omit<PlaceInput, "lat" | "lng" | "tags">;
  const EMPTY: Fields = {
    name: "",
    city: "",
    country: "",
    cuisine: "",
    priceLevel: null,
    verdict: "to_judge",
    vegetarianOptions: false,
    veganOptions: false,
    occasions: [],
    review: "",
    privateNote: "",
  };
  // The form edits a copy: later changes to the list must not overwrite what is being typed.
  let fields = $state<Fields>(
    untrack(() => {
      const source: Fields = place ?? EMPTY;
      return {
        name: source.name,
        city: source.city,
        country: source.country,
        cuisine: source.cuisine,
        priceLevel: source.priceLevel,
        verdict: source.verdict,
        vegetarianOptions: source.vegetarianOptions,
        veganOptions: source.veganOptions,
        occasions: [...source.occasions],
        review: source.review,
        privateNote: source.privateNote,
      };
    }),
  );
  let tags = $state(untrack(() => place?.tags.join(", ") ?? ""));
  let pasted = $state("");
  let positionMessage = $state("");
  let error = $state("");
  let busy = $state(false);
  let isOpen = true;
  onDestroy(() => (isOpen = false));

  const suggestions = (key: "city" | "country" | "cuisine") => [
    ...new Set(known.map((item) => item[key]).filter(Boolean)),
  ];

  function readPasted() {
    const result = parseCoordinates(pasted);
    if (result.kind === "found") {
      position = result.coordinates;
      onedited();
      positionMessage = "";
      pasted = "";
    } else if (result.kind === "short-link") {
      positionMessage =
        "I link brevi non contengono la posizione. Aprilo nel browser e copia l'indirizzo completo.";
    } else {
      positionMessage =
        "Qui non trovo una posizione. Incolla un link di Google Maps o le coordinate.";
    }
  }

  function useCurrentPosition() {
    const before = position;
    // The answer can take seconds: by then the form may be closed or the map tapped.
    const isStillWanted = () => isOpen && position === before;
    positionMessage = "Cerco la tua posizione";
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (isStillWanted()) {
          position = { lat: coords.latitude, lng: coords.longitude };
          onedited();
        }
        positionMessage = "";
      },
      () => (positionMessage = "Posizione non disponibile. Tocca il punto sulla mappa."),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    if (!position) {
      error = "Manca la posizione: tocca il punto sulla mappa.";
      return;
    }
    busy = true;
    error = "";
    const input: PlaceInput = {
      ...fields,
      ...position,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };
    try {
      let id = place?.id;
      if (id) await ownerApi.updatePlace(id, input);
      else id = await ownerApi.createPlace(input);
      await onsaved(id, input, () => isOpen);
    } catch (cause) {
      error = explain(cause, "Posto non salvato. Controlla i campi e la connessione, poi riprova.");
    } finally {
      busy = false;
    }
  }
</script>

<form onsubmit={submit} oninput={onedited}>
  <h2 tabindex="-1" {@attach focusHeading}>{place ? "Modifica posto" : "Nuovo posto"}</h2>
  <label>
    Nome
    <input required maxlength="120" bind:value={fields.name} />
  </label>

  <fieldset>
    <legend>Posizione</legend>
    <p class="hint" role="status">
      {position
        ? `Segnata: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}. Tocca la mappa per spostarla.`
        : "Tocca il punto sulla mappa, oppure:"}
    </p>
    <button type="button" onclick={useCurrentPosition}>Usa dove sono ora</button>
    <p class="hint">Solo se sei nel locale: salva il punto esatto in cui ti trovi.</p>
    <label>
      Link di Google Maps o coordinate
      <input bind:value={pasted} onchange={readPasted} />
    </label>
    <p class="hint" role="status">{positionMessage}</p>
  </fieldset>

  <fieldset>
    <legend>Giudizio</legend>
    {#each Object.entries(VERDICT_LABELS) as [value, label] (value)}
      <label class="check">
        <input type="radio" name="verdict" {value} bind:group={fields.verdict} />
        {label}
      </label>
    {/each}
    <p class="hint">Chi ha il link vede solo i posti consigliati.</p>
  </fieldset>

  {#each [["city", "Città"], ["country", "Paese"], ["cuisine", "Cucina"]] as const as [key, label] (key)}
    <label>
      {label}
      <input maxlength="120" list={`known-${key}`} bind:value={fields[key]} />
    </label>
    <datalist id={`known-${key}`}>
      {#each suggestions(key) as value (value)}<option {value}></option>{/each}
    </datalist>
  {/each}

  <label>
    Prezzo
    <select bind:value={fields.priceLevel}>
      <option value={null}>Non indicato</option>
      {#each [1, 2, 3, 4] as level (level)}<option value={level}>{price(level)}</option>{/each}
    </select>
  </label>

  <fieldset>
    <legend>Opzioni e occasioni</legend>
    <label class="check">
      <input type="checkbox" bind:checked={fields.vegetarianOptions} /> Opzioni vegetariane
    </label>
    <label class="check">
      <input type="checkbox" bind:checked={fields.veganOptions} /> Opzioni vegane
    </label>
    {#each OCCASIONS as occasion (occasion)}
      <label class="check">
        <input type="checkbox" value={occasion} bind:group={fields.occasions} />
        {occasion}
      </label>
    {/each}
  </fieldset>

  <label>
    Tag, separati da virgola
    <input bind:value={tags} />
  </label>
  <label>
    Recensione
    <textarea rows="5" maxlength="5000" bind:value={fields.review}></textarea>
  </label>
  <label>
    Nota privata, la vedi solo tu
    <textarea rows="2" maxlength="5000" bind:value={fields.privateNote}></textarea>
  </label>

  <p class="error" role="alert">{error}</p>
  <div class="actions">
    <button class="primary" disabled={busy}>Salva posto</button>
    <button type="button" onclick={oncancel}>Annulla</button>
  </div>
</form>
