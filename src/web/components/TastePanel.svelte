<script lang="ts">
  import { tick } from "svelte";
  import type { GuestPlace } from "../../shared/place";
  import { affinity, suggest, VOTES_FOR_AFFINITY, type Vote, type Votes } from "../../shared/taste";
  import { cityAndCountry } from "../labels";
  import VoteButtons from "./VoteButtons.svelte";

  interface Props {
    /** Every shared place, and those that pass the filters. */
    places: GuestPlace[];
    visible: GuestPlace[];
    votes: Votes;
    /** Places the guest does not know, not to be asked again. */
    unknown: string[];
    onvote: (id: string, vote: Vote | null) => void;
    onclear: () => void;
    onselect: (id: string) => void;
  }
  let {
    places,
    visible,
    votes,
    unknown = $bindable(),
    onvote,
    onclear,
    onselect,
  }: Props = $props();

  const SHOWN = 3;
  let title = $state<HTMLHeadingElement>();
  let question = $state<HTMLParagraphElement>();

  const match = $derived(affinity(places, votes));
  const missing = $derived(VOTES_FOR_AFFINITY - match.total);
  const suggestions = $derived(suggest(visible, places, votes).slice(0, SHOWN));
  const next = $derived(visible.find((place) => !votes[place.id] && !unknown.includes(place.id)));

  async function answered() {
    await tick();
    (question ?? title)?.focus(); // The buttons now belong to another place, or are gone.
  }
</script>

<section class="taste">
  <h2 tabindex="-1" bind:this={title}>Abbiamo gli stessi gusti?</h2>
  <p role="status">
    {#if missing <= 0}
      <strong>Andiamo d'accordo su {match.agreed} posti su {match.total}.</strong>
    {:else if missing === 1}
      Dimmi com'è andata in un altro posto e te lo dico.
    {:else}
      Dimmi com'è andata in {missing} posti e te lo dico.
    {/if}
  </p>

  {#if next}
    <p tabindex="-1" bind:this={question}>
      Hai mangiato da <strong>{next.name}</strong>{cityAndCountry(next) &&
        `, ${cityAndCountry(next)}`}?
    </p>
    <div class="actions">
      <VoteButtons
        vote={undefined}
        onvote={(vote) => {
          onvote(next.id, vote);
          answered();
        }}
      />
      <button
        onclick={() => {
          unknown = [...unknown, next.id];
          answered();
        }}
      >
        Non lo conosco
      </button>
    </div>
  {/if}

  {#if suggestions.length > 0}
    <h3>Potrebbero piacerti</h3>
    <ol>
      {#each suggestions as { place, because, shared } (place.id)}
        <li>
          <button class="link" onclick={() => onselect(place.id)}>{place.name}</button>
          <p class="hint">Come {because.name}: {shared.join(", ")}</p>
        </li>
      {/each}
    </ol>
  {/if}

  <p class="hint">Le tue risposte restano su questo dispositivo. Non le vede nessun altro.</p>
  {#if match.total > 0}
    <button class="link" onclick={onclear}>Cancella le mie risposte</button>
  {/if}
</section>
