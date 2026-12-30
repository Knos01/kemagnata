<script lang="ts" module>
  // Both outlive the list, which closes with every place.
  let isOpen = $state(false);
  const expanded = $state({ cuisine: false, city: false, country: false });
</script>

<script lang="ts">
  import type { Filters } from "../../shared/filters";
  import type { GuestPlace } from "../../shared/place";
  import { foodFor } from "../food";
  import { countPlaces, hasStamp, passport, summary, toggleStamp } from "../passport";

  interface Props {
    /** Every place this person receives, and how many of them pass the filters. */
    places: GuestPlace[];
    visibleCount: number;
    filters: Filters;
  }
  let { places, visibleCount, filters = $bindable() }: Props = $props();

  const SHOWN = 5;
  const KINDS = [
    { kind: "cuisine", title: "Cucine" },
    { kind: "city", title: "Città" },
    { kind: "country", title: "Paesi" },
  ] as const;
  const more = (count: number) => (count === 1 ? "Un'altra voce" : `Altre ${count} voci`);

  const stamps = $derived(passport(places));
  const isChosen = $derived(
    KINDS.some(({ kind }) => stamps[kind].some(({ label }) => hasStamp(filters, kind, label))),
  );
</script>

<details class="passport" bind:open={isOpen}>
  <summary><strong>Passaporto</strong> <span class="hint">{summary(places)}</span></summary>
  {#each KINDS as { kind, title } (kind)}
    {#if stamps[kind].length > 0}
      <div role="group" aria-labelledby={`passport-${kind}`}>
        <h3 id={`passport-${kind}`}>{title}</h3>
        <div class="actions">
          {#each stamps[kind].slice(0, expanded[kind] ? Infinity : SHOWN) as { label, count } (label)}
            <button
              class="passport-stamp"
              aria-pressed={hasStamp(filters, kind, label)}
              onclick={() => (filters = toggleStamp(places, filters, kind, label))}
            >
              {#if kind === "cuisine"}<span aria-hidden="true">{foodFor(label)}</span>{/if}
              <span class="passport-label">{label}</span>
              <small>{countPlaces(count)}</small>
            </button>
          {/each}
          {#if stamps[kind].length > SHOWN}
            <button
              class="link"
              aria-expanded={expanded[kind]}
              onclick={() => (expanded[kind] = !expanded[kind])}
            >
              {expanded[kind] ? "Mostra meno" : more(stamps[kind].length - SHOWN)}
            </button>
          {/if}
        </div>
      </div>
    {/if}
  {/each}
  <p class="hint" role="status">
    {#if isChosen}Vedi {countPlaces(visibleCount)} su {places.length}.{/if}
  </p>
</details>
