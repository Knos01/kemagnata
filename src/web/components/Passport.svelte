<script lang="ts" module>
  // Outlives the tab, which closes with every place.
  const expanded = $state({ city: false, cuisine: false, country: false });
</script>

<script lang="ts">
  import { NO_FILTERS, sameLabel, type Filters } from "../../shared/filters";
  import type { GuestPlace } from "../../shared/place";
  import { focusHeading } from "../focus";
  import { foodFor } from "../food";
  import { countPlaces, passport, summary, type StampKind } from "../passport";

  interface Props {
    /** Every place this person receives. */
    places: GuestPlace[];
    filters: Filters;
    /** An entry was chosen: the list now shows its places. */
    onchosen: () => void;
  }
  let { places, filters = $bindable(), onchosen }: Props = $props();

  const SHOWN = 6;
  const KINDS = [
    { kind: "city", title: "Città" },
    { kind: "cuisine", title: "Cucine" },
    { kind: "country", title: "Paesi" },
  ] as const;
  const more = (count: number) => (count === 1 ? "Un'altra voce" : `Altre ${count} voci`);
  const stamps = $derived(passport(places));

  function choose(kind: StampKind, label: string) {
    if (sameLabel(filters[kind], label)) {
      filters[kind] = "";
      return;
    }
    // The other filters go, so that the list holds as many places as promised here.
    filters = { ...NO_FILTERS, [kind]: label };
    onchosen();
  }
</script>

<section class="passport">
  <h2 tabindex="-1" {@attach focusHeading}>Passaporto</h2>
  <p>{summary(places)}</p>
  {#each KINDS as { kind, title } (kind)}
    {#if stamps[kind].length > 0}
      <div role="group" aria-labelledby={`passport-${kind}`}>
        <h3 id={`passport-${kind}`}>{title}</h3>
        {#each stamps[kind].slice(0, expanded[kind] ? Infinity : SHOWN) as { label, count } (label)}
          <button
            class="passport-entry"
            aria-pressed={sameLabel(filters[kind], label)}
            onclick={() => choose(kind, label)}
          >
            <span class="passport-label">
              {#if kind === "cuisine"}<span aria-hidden="true">{foodFor(label)}</span>{/if}
              {label}
            </span>
            <span class="passport-bar" aria-hidden="true">
              <span style:width={`${(100 * count) / stamps[kind][0]!.count}%`}></span>
            </span>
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
    {/if}
  {/each}
</section>
