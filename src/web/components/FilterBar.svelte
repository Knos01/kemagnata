<script lang="ts">
  import { NO_FILTERS, sameLabel, type Filters } from "../../shared/filters";
  import type { GuestPlace } from "../../shared/place";
  import { price, VERDICT_LABELS } from "../labels";

  interface Props {
    places: GuestPlace[];
    isOwner: boolean;
    /** How many shared places the guest marked. */
    wishCount: number;
    filters: Filters;
  }
  let { places, isOwner, wishCount, filters = $bindable() }: Props = $props();

  const unique = (values: string[]) =>
    [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "it"));

  const inCountry = $derived(
    places.filter((place) => !filters.country || sameLabel(place.country, filters.country)),
  );
  const choices = $derived([
    { key: "country", label: "Paese", values: unique(places.map((p) => p.country)) },
    { key: "city", label: "Città", values: unique(inCountry.map((p) => p.city)) },
    { key: "cuisine", label: "Cucina", values: unique(places.map((p) => p.cuisine)) },
    { key: "occasion", label: "Occasione", values: unique(places.flatMap((p) => p.occasions)) },
    { key: "tag", label: "Tag", values: unique(places.flatMap((p) => p.tags)) },
  ] as const);
  const activeCount = $derived(
    // The search text and the marks have their own controls outside the panel.
    Object.entries(filters).filter(
      ([key, value]) => key !== "text" && key !== "wished" && Boolean(value),
    ).length,
  );

  function choose(key: (typeof choices)[number]["key"], value: string) {
    filters[key] = value;
    if (key === "country") filters.city = "";
  }
</script>

<search>
  <input
    type="search"
    aria-label="Cerca tra i posti"
    placeholder="Cerca nome, piatto, città"
    bind:value={filters.text}
  />
  <details>
    <summary>Filtri{activeCount ? ` (${activeCount} attivi)` : ""}</summary>
    <div class="filters">
      {#each choices as { key, label, values } (key)}
        <label>
          {label}
          <select value={filters[key]} onchange={(e) => choose(key, e.currentTarget.value)}>
            <option value="">Tutto</option>
            {#each values as value (value)}<option {value}>{value}</option>{/each}
          </select>
        </label>
      {/each}
      <label>
        Prezzo massimo
        <select bind:value={filters.maxPrice}>
          <option value={null}>Tutto</option>
          {#each [1, 2, 3, 4] as level (level)}<option value={level}>{price(level)}</option>{/each}
        </select>
      </label>
      {#if isOwner}
        <label>
          Giudizio
          <select bind:value={filters.verdict}>
            <option value="">Tutto</option>
            {#each Object.entries(VERDICT_LABELS) as [value, label] (value)}
              <option {value}>{label}</option>
            {/each}
          </select>
        </label>
      {/if}
      <label class="check">
        <input type="checkbox" bind:checked={filters.vegetarian} /> Opzioni vegetariane
      </label>
      <label class="check">
        <input type="checkbox" bind:checked={filters.vegan} /> Opzioni vegane
      </label>
      {#if activeCount}
        <button
          onclick={() => (filters = { ...NO_FILTERS, text: filters.text, wished: filters.wished })}
        >
          Togli i filtri
        </button>
      {/if}
    </div>
  </details>
  {#if !isOwner && places.length > 0}
    <button
      class="only-wished"
      aria-pressed={filters.wished}
      onclick={() => (filters.wished = !filters.wished)}
    >
      Solo dove voglio andare ({wishCount})
    </button>
    {#if filters.wished}
      <p class="hint">I segni restano su questo dispositivo. Non li vede nessun altro.</p>
    {/if}
  {/if}
</search>
