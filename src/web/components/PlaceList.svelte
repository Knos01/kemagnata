<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import { formatDistance, nearestFirst } from "../../shared/distance";
  import type { GuestPlace, OwnerPlace } from "../../shared/place";
  import { foodFor } from "../food";
  import { cityAndCountry, price, VERDICT_LABELS } from "../labels";
  import type { Nearby } from "../nearby.svelte";
  import { countPlaces } from "../passport";
  import WishButton from "./WishButton.svelte";

  interface Props {
    places: (GuestPlace | OwnerPlace)[];
    total: number;
    isOwner: boolean;
    nearby: Nearby;
    photoUrl: (id: string) => string;
    /** Marked places, whether the list shows only those, and how to change a mark. */
    wishes: string[];
    onlyWished: boolean;
    onwish: (id: string) => void;
    onselect: (id: string) => void;
    onsurprise: () => void;
  }
  let {
    places,
    total,
    isOwner,
    nearby,
    photoUrl,
    wishes,
    onlyWished,
    onwish,
    onselect,
    onsurprise,
  }: Props = $props();

  const NOTHING_TO_SORT = "Nessun posto da ordinare. Prova con meno filtri.";
  let menu = $state<HTMLUListElement>();
  let nothing = $state<HTMLParagraphElement>();
  const isNearby = $derived(nearby.isSearching || nearby.from !== null);
  const message = $derived(
    nearby.message === NOTHING_TO_SORT && places.length > 0 ? "" : nearby.message,
  );
  const rows = $derived(
    nearby.from
      ? nearestFirst(places, nearby.from)
      : places.map((place) => ({ place, meters: null })),
  );

  const details = (place: GuestPlace) =>
    [place.cuisine, cityAndCountry(place)].filter(Boolean).join(", ");

  function toggleNearby() {
    if (isNearby) nearby.stop();
    else if (places.length === 0) nearby.stop(NOTHING_TO_SORT);
    else nearby.start();
  }

  async function toggleWish(id: string, index: number) {
    onwish(id);
    if (!onlyWished) return;
    await tick(); // The row left the list with its button: the next one takes the focus.
    const flags = menu?.querySelectorAll<HTMLElement>(".wish") ?? [];
    (flags[Math.min(index, flags.length - 1)] ?? nothing)?.focus();
  }

  onDestroy(() => nearby.leave());
</script>

{#if total > 0}
  <div class="list-tools">
    <strong>{countPlaces(places.length)}</strong>
    {#if places.length > 1}<button class="surprise" onclick={onsurprise}>Sorprendimi</button>{/if}
    <button aria-pressed={isNearby} onclick={toggleNearby}>Vicino a me</button>
  </div>
  <p class="hint" role="status">{message}</p>
{/if}

{#if places.length > 0}
  <ul class="menu" bind:this={menu}>
    {#each rows as { place, meters }, index (place.id)}
      <li>
        <button data-place={place.id} onclick={() => onselect(place.id)}>
          <span class="picture" aria-hidden="true">
            {#if place.photos[0]}
              <img src={photoUrl(place.photos[0].id)} alt="" loading="lazy" />
            {:else}
              {foodFor(place.cuisine)}
            {/if}
          </span>
          <span class="card-title">
            <span class="name" id={`name-${place.id}`}>{place.name}</span>
            {#if place.priceLevel}
              <span class="price" aria-label={`Prezzo ${place.priceLevel} su 4`}>
                {price(place.priceLevel)}
              </span>
            {/if}
          </span>
          <span class="details">
            <span>{details(place)}</span>
            {#if meters !== null}<span class="distance">{formatDistance(meters)}</span>{/if}
          </span>
          {#if place.review}<span class="excerpt">{place.review}</span>{/if}
          {#if "verdict" in place && place.verdict !== "recommended"}
            <span class="stamp">{VERDICT_LABELS[place.verdict]}</span>
          {/if}
          {#if place.visitedRecently}<span class="fresh">Visitato di recente</span>{/if}
        </button>
        {#if !isOwner}
          <WishButton
            wished={wishes.includes(place.id)}
            describedby={`name-${place.id}`}
            ontoggle={() => toggleWish(place.id, index)}
          />
        {/if}
      </li>
    {/each}
  </ul>
{:else if total > 0}
  <p class="empty" tabindex="-1" bind:this={nothing}>
    {#if onlyWished && wishes.length === 0}
      Non hai segnato nessun posto. Tocca la bandierina accanto a quelli dove vuoi andare.
    {:else}
      Nessun posto corrisponde. Prova con meno filtri o un'altra parola.
    {/if}
  </p>
{:else if isOwner}
  <p class="empty">La tavola è vuota. Aggiungi il primo posto in cui hai mangiato bene.</p>
{:else}
  <p class="empty">Non ci sono ancora posti consigliati. Torna tra un po'.</p>
{/if}
