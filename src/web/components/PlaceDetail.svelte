<script lang="ts">
  import type { GuestPlace, OwnerPlace } from "../../shared/place";
  import { explain, ownerApi } from "../api";
  import { focusHeading } from "../focus";
  import { cityAndCountry, price, VERDICT_LABELS } from "../labels";
  import type { Vote } from "../../shared/taste";
  import WishButton from "./WishButton.svelte";
  import VoteButtons from "./VoteButtons.svelte";
  import PhotoUpload from "./PhotoUpload.svelte";
  import Visits from "./Visits.svelte";

  interface Props {
    place: GuestPlace | OwnerPlace;
    photoUrl: (id: string) => string;
    vote: Vote | undefined;
    /** Only guests vote: the owner has the verdict. */
    onvote: ((vote: Vote | null) => void) | null;
    wished: boolean;
    /** Only guests mark places to try. */
    onwish: (() => void) | null;
    onback: () => void;
    /** Returns what to tell the reader. */
    onshare: () => Promise<string>;
    onedit: () => void;
    onchanged: () => Promise<void>;
    onedited: (hasUnsavedEdits: boolean) => void;
    ondeleted: (id: string) => void;
  }
  let {
    place,
    photoUrl,
    vote,
    onvote,
    wished,
    onwish,
    onback,
    onshare,
    onedit,
    onchanged,
    onedited,
    ondeleted,
  }: Props = $props();

  const owned = $derived("verdict" in place ? place : null);
  const directions = $derived(
    `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`,
  );
  const options = $derived(
    [
      place.vegetarianOptions && "opzioni vegetariane",
      place.veganOptions && "opzioni vegane",
      ...place.occasions,
      ...place.tags,
    ].filter(Boolean),
  );
  let error = $state("");
  let shareMessage = $state("");
  let isSharing = false;

  async function share() {
    if (isSharing) return;
    isSharing = true;
    shareMessage = "";
    shareMessage = await onshare();
    isSharing = false;
  }

  async function attempt(action: () => Promise<unknown>, after: () => void | Promise<void>) {
    error = "";
    try {
      await action();
      await after();
    } catch (cause) {
      error = explain(cause, "Modifica non salvata. Controlla la connessione e riprova.");
    }
  }

  function removePlace() {
    if (confirm(`Eliminare "${place.name}" con le sue visite e foto? Non si può annullare.`)) {
      const { id } = place;
      void attempt(
        () => ownerApi.deletePlace(id),
        () => ondeleted(id),
      );
    }
  }

  function removePhoto(id: string) {
    if (confirm("Eliminare questa foto? Non si può annullare.")) {
      void attempt(() => ownerApi.deletePhoto(id), onchanged);
    }
  }
</script>

<article>
  <button class="back" onclick={onback}>Tutti i posti</button>
  <h2 tabindex="-1" {@attach focusHeading}>{place.name}</h2>
  <p class="details">
    {[place.cuisine, cityAndCountry(place), place.priceLevel && price(place.priceLevel)]
      .filter(Boolean)
      .join(", ")}
  </p>
  {#if owned && owned.verdict !== "recommended"}
    <p class="stamp">{VERDICT_LABELS[owned.verdict]}, lo vedi solo tu</p>
  {/if}
  {#if place.visitedRecently}<p class="fresh">Visitato di recente</p>{/if}

  {#if place.photos.length > 0}
    <ul class="photos">
      {#each place.photos as photo, index (photo.id)}
        <li>
          <img src={photoUrl(photo.id)} alt={`${place.name}, foto ${index + 1}`} loading="lazy" />
          {#if owned}<button onclick={() => removePhoto(photo.id)}>Elimina foto</button>{/if}
        </li>
      {/each}
    </ul>
  {/if}

  {#if place.review}<p class="review">{place.review}</p>{/if}
  {#if options.length > 0}<p class="options">{options.join(", ")}</p>{/if}
  <p><a href={directions} target="_blank" rel="noreferrer">Apri in Google Maps</a></p>
  {#if !owned || owned.verdict === "recommended"}
    <div class="share">
      <button onclick={share}>Condividi questo posto</button>
      <p role="status">{shareMessage}</p>
    </div>
  {/if}

  {#if onwish}
    <div class="wish-here">
      <WishButton {wished} ontoggle={onwish} />
      <p class="hint">Il segno resta su questo dispositivo. Non lo vede nessun altro.</p>
    </div>
  {/if}

  {#if onvote}
    <section class="taste">
      <h3>L'hai provato?</h3>
      <div class="actions"><VoteButtons {vote} {onvote} /></div>
    </section>
  {/if}

  {#if owned}
    {#if owned.privateNote}
      <section class="private">
        <h3>Nota privata</h3>
        <p class="review">{owned.privateNote}</p>
      </section>
    {/if}
    <PhotoUpload placeId={owned.id} visitId={null} {onchanged} />
    <Visits place={owned} {onchanged} {onedited} />
    <p class="error" role="alert">{error}</p>
    <div class="actions">
      <button class="primary" onclick={onedit}>Modifica</button>
      <button class="danger" onclick={removePlace}>Elimina posto</button>
    </div>
  {/if}
</article>
