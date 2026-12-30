<script lang="ts">
  import type { GuestPlace, OwnerPlace } from "../../shared/place";
  import { cityAndCountry, price, VERDICT_LABELS } from "../labels";

  interface Props {
    places: (GuestPlace | OwnerPlace)[];
    total: number;
    isOwner: boolean;
    onselect: (id: string) => void;
  }
  let { places, total, isOwner, onselect }: Props = $props();

  const details = (place: GuestPlace) =>
    [place.cuisine, cityAndCountry(place)].filter(Boolean).join(", ");
</script>

{#if places.length > 0}
  <ul class="menu">
    {#each places as place (place.id)}
      <li>
        <button data-place={place.id} onclick={() => onselect(place.id)}>
          <span class="dish">
            <span class="name">{place.name}</span>
            {#if place.priceLevel}
              <span class="leader" aria-hidden="true"></span>
              <span class="price" aria-label={`Prezzo ${place.priceLevel} su 4`}>
                {price(place.priceLevel)}
              </span>
            {/if}
          </span>
          <span class="details">{details(place)}</span>
          {#if "verdict" in place && place.verdict !== "recommended"}
            <span class="stamp">{VERDICT_LABELS[place.verdict]}</span>
          {/if}
          {#if place.visitedRecently}<span class="fresh">Visitato di recente</span>{/if}
        </button>
      </li>
    {/each}
  </ul>
{:else if total > 0}
  <p class="empty">Nessun posto corrisponde. Prova con meno filtri o un'altra parola.</p>
{:else if isOwner}
  <p class="empty">La tavola è vuota. Aggiungi il primo posto in cui hai mangiato bene.</p>
{:else}
  <p class="empty">Non ci sono ancora posti consigliati. Torna tra un po'.</p>
{/if}
