<script lang="ts">
  import { matches, NO_FILTERS, sameLabel, type Filters } from "../../shared/filters";
  import type { GuestPlace, OwnerPlace, Verdict } from "../../shared/place";
  import { foodFor } from "../food";
  import { price } from "../labels";
  import { countPlaces, passport } from "../passport";

  interface Props {
    places: (GuestPlace | OwnerPlace)[];
    isOwner: boolean;
    /** The shared places the guest marked. */
    wishes: string[];
    filters: Filters;
  }
  let { places, isOwner, wishes, filters = $bindable() }: Props = $props();

  const unique = (values: string[]) =>
    [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "it"));

  const inCountry = $derived(
    places.filter((place) => !filters.country || sameLabel(place.country, filters.country)),
  );
  const choices = $derived([
    { key: "country", label: "Paese", values: unique(places.map((p) => p.country)) },
    { key: "city", label: "Città", values: unique(inCountry.map((p) => p.city)) },
    { key: "occasion", label: "Occasione", values: unique(places.flatMap((p) => p.occasions)) },
    { key: "tag", label: "Tag", values: unique(places.flatMap((p) => p.tags)) },
  ] as const);
  /** What is chosen in the closed part, to be read without opening it. */
  const others = $derived(
    [
      ...choices.map(({ key }) => filters[key]),
      filters.maxPrice && `fino a ${price(filters.maxPrice)}`,
      filters.vegetarian && "vegetariano",
      filters.vegan && "vegano",
    ].filter(Boolean),
  );

  const DISHES_SHOWN = 7;
  let showsAllDishes = $state(false);
  // Counted among the places that pass the other filters, so that no dish leads to an empty list.
  const dishes = $derived.by(() => {
    const others = { ...filters, cuisine: "" };
    const found = passport(
      places.filter((place) => matches(place, others, (id) => wishes.includes(id))),
    ).cuisine;
    const isListed = found.some(({ label }) => sameLabel(label, filters.cuisine));
    return !filters.cuisine || isListed ? found : [...found, { label: filters.cuisine, count: 0 }];
  });
  const shownDishes = $derived(
    dishes.filter(
      ({ label }, index) =>
        showsAllDishes || index < DISHES_SHOWN || sameLabel(label, filters.cuisine),
    ),
  );

  const VERDICTS: { value: Verdict | ""; label: string }[] = [
    { value: "", label: "Tutti" },
    { value: "to_judge", label: "Da giudicare" },
    { value: "recommended", label: "Consigliati" },
    { value: "not_convinced", label: "Non convinto" },
  ];
  const countOf = (verdict: Verdict | "") =>
    places.filter((place) => !verdict || ("verdict" in place && place.verdict === verdict)).length;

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
  {#if dishes.length > 0}
    <div class="dishes" role="group" aria-label="Cucina">
      {#each shownDishes as { label, count } (label)}
        <button
          aria-pressed={sameLabel(filters.cuisine, label)}
          aria-label={`${label}, ${countPlaces(count)}`}
          onclick={() => (filters.cuisine = sameLabel(filters.cuisine, label) ? "" : label)}
        >
          <span class="dish-icon" aria-hidden="true">{foodFor(label)}</span>
          <span>{label}</span>
          <small>{count}</small>
        </button>
      {/each}
      {#if dishes.length > DISHES_SHOWN}
        <button aria-expanded={showsAllDishes} onclick={() => (showsAllDishes = !showsAllDishes)}>
          <span class="dish-icon" aria-hidden="true">{showsAllDishes ? "−" : "+"}</span>
          <span>{showsAllDishes ? "meno" : "altre"}</span>
        </button>
      {/if}
    </div>
  {/if}
  {#if isOwner && places.length > 0}
    <div class="segments" role="group" aria-label="Giudizio">
      {#each VERDICTS as { value, label } (value)}
        {#if value !== "not_convinced" || countOf(value) > 0 || filters.verdict === value}
          <button
            aria-pressed={filters.verdict === value}
            onclick={() => (filters.verdict = value)}
          >
            {label} <small>{countOf(value)}</small>
          </button>
        {/if}
      {/each}
    </div>
  {/if}
  <details>
    <summary>Altri filtri{others.length > 0 ? `: ${others.join(", ")}` : ""}</summary>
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
      <label class="check">
        <input type="checkbox" bind:checked={filters.vegetarian} /> Opzioni vegetariane
      </label>
      <label class="check">
        <input type="checkbox" bind:checked={filters.vegan} /> Opzioni vegane
      </label>
    </div>
  </details>
  {#if others.length > 0 || filters.cuisine || filters.verdict}
    <button
      class="link"
      onclick={() => (filters = { ...NO_FILTERS, text: filters.text, wished: filters.wished })}
    >
      Togli i filtri
    </button>
  {/if}
  {#if !isOwner && places.length > 0}
    <button
      class="only-wished"
      aria-pressed={filters.wished}
      onclick={() => (filters.wished = !filters.wished)}
    >
      Solo dove voglio andare ({wishes.length})
    </button>
    {#if filters.wished}
      <p class="hint">I segni restano su questo dispositivo. Non li vede nessun altro.</p>
    {/if}
  {/if}
</search>
