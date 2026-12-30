<script lang="ts">
  import type { GuestPlace, OwnerPlace, Verdict } from "../../shared/place";
  import { explain, ownerApi } from "../api";
  import { focusHeading } from "../focus";
  import { foodFor } from "../food";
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
    /** The verdict is saved: show it everywhere. */
    onjudged: (id: string, verdict: Verdict) => Promise<void>;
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
    onjudged,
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
  let isJudging = $state(false);

  type Section = "review" | "visits" | "private";
  const SECTIONS: { section: Section; label: string }[] = [
    { section: "review", label: "Recensione" },
    { section: "visits", label: "Visite e foto" },
    { section: "private", label: "Solo per me" },
  ];
  let section = $state<Section>("review");

  async function judge(target: OwnerPlace, verdict: Verdict) {
    if (isJudging || target.verdict === verdict) return;
    isJudging = true;
    await attempt(
      () => ownerApi.updatePlace(target.id, { ...target, verdict }),
      () => onjudged(target.id, verdict),
    );
    isJudging = false;
  }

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

{#snippet photos()}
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
{/snippet}

<article>
  <button class="back" onclick={onback}>Tutti i posti</button>
  <div class="place-title">
    <span class="place-dish" aria-hidden="true">{foodFor(place.cuisine)}</span>
    <div>
      <h2 tabindex="-1" {@attach focusHeading}>{place.name}</h2>
      <p class="details">
        {[place.cuisine, cityAndCountry(place), place.priceLevel && price(place.priceLevel)]
          .filter(Boolean)
          .join(", ")}
      </p>
    </div>
  </div>
  {#if place.visitedRecently}<p class="fresh">Visitato di recente</p>{/if}

  {#if owned}
    <div class="judge">
      <div class="segments" role="group" aria-label="Giudizio">
        {#each Object.entries(VERDICT_LABELS) as [value, label] (value)}
          <button
            aria-pressed={owned.verdict === value}
            aria-disabled={isJudging}
            onclick={() => judge(owned, value as Verdict)}
          >
            {label}
          </button>
        {/each}
      </div>
      <p class="hint" role="status">
        {owned.verdict === "recommended" ? "Lo vede chi ha il link." : "Lo vedi solo tu."}
      </p>
    </div>
    <p class="error" role="alert">{error}</p>
    <div class="sections" role="group" aria-label="Parti della scheda">
      {#each SECTIONS as { section: value, label } (value)}
        <button aria-pressed={section === value} onclick={() => (section = value)}>{label}</button>
      {/each}
    </div>
  {/if}

  <div class="section" hidden={section !== "review"}>
    {#if !owned}{@render photos()}{/if}
    {#if place.review}
      <p class="review">{place.review}</p>
    {:else if owned}
      <p class="hint">Ancora nessuna recensione. Premi Modifica per scriverla.</p>
    {/if}
    {#if options.length > 0}<p class="options">{options.join(", ")}</p>{/if}
  </div>
  {#if owned}
    <!-- Hidden, not removed: an unfinished note or upload survives a look at the review. -->
    <div class="section" hidden={section !== "visits"}>
      {@render photos()}
      <PhotoUpload placeId={owned.id} visitId={null} {onchanged} />
      <Visits place={owned} {onchanged} {onedited} />
    </div>
    <div class="section" hidden={section !== "private"}>
      <h3>Nota privata</h3>
      <p class="review">{owned.privateNote || "Nessuna nota."}</p>
      <button class="danger" onclick={removePlace}>Elimina posto</button>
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

  <footer class="place-actions">
    <p role="status">{shareMessage}</p>
    <a class="go" href={directions} target="_blank" rel="noreferrer">Portami qui</a>
    {#if !owned || owned.verdict === "recommended"}
      <button aria-label="Condividi questo posto" onclick={share}>Condividi</button>
    {/if}
    {#if owned}<button onclick={onedit}>Modifica</button>{/if}
  </footer>
</article>
