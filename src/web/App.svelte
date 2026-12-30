<script lang="ts">
  import { tick } from "svelte";
  import type { GuestPlace, OwnerPlace, PlaceInput } from "../shared/place";
  import type { Coordinates } from "../shared/coordinates";
  import { matches, NO_FILTERS } from "../shared/filters";
  import type { Vote, Votes } from "../shared/taste";
  import { readVotes, writeVotes } from "./votes";
  import { toggleWish } from "../shared/wishes";
  import { readWishes, WISHES_KEY, writeWishes } from "./wishes";
  import { Nearby } from "./nearby.svelte";
  import TastePanel from "./components/TastePanel.svelte";
  import { ApiError, explain, guestApi, ownerApi, whenSessionExpires } from "./api";
  import { linkedPlace, placeFragment } from "./place-link";
  import { countPlaces } from "./passport";
  import { shareLink } from "./share";
  import FilterBar from "./components/FilterBar.svelte";
  import Login from "./components/Login.svelte";
  import Passport from "./components/Passport.svelte";
  import PlaceDetail from "./components/PlaceDetail.svelte";
  import PlaceForm from "./components/PlaceForm.svelte";
  import PlaceList from "./components/PlaceList.svelte";

  type View = { name: "list" | "detail" | "form" | "import"; id: string | null };
  const LIST: View = { name: "list", id: null };
  const STALE_LIST = "Elenco non aggiornato. Controlla la connessione.";

  // The map is ten times larger than the rest: it downloads alongside and never delays the list.
  const mapComponent = import("./components/PlacesMap.svelte");
  mapComponent.catch(() => {}); // The page shows the failure once the list is ready.

  const shareToken = /^\/s\/([^/]+)/.exec(location.pathname)?.[1];
  const isOwner = !shareToken;
  const api = shareToken ? guestApi(decodeURIComponent(shareToken)) : ownerApi;

  let status = $state<"loading" | "ready" | "login" | "bad-link" | "error">("loading");
  let isSessionExpired = $state(false);
  let loginDialog = $state<HTMLDialogElement>();
  let places = $state.raw<(GuestPlace | OwnerPlace)[]>([]);
  let filters = $state({ ...NO_FILTERS });
  let view = $state.raw<View>(LIST);
  let draft = $state.raw<Coordinates | null>(null);
  let votes = $state.raw<Votes>(isOwner ? {} : readVotes());
  let storedWishes = $state.raw<string[]>(isOwner ? [] : readWishes());
  const nearby = new Nearby(); // Outlives the list, so the order survives a look at a place.
  let unknownPlaces = $state<string[]>([]); // Outlives the list, which closes with every place.
  let hasUnsavedEdits = false;
  let notice = $state("");
  let nextNotice = ""; // For the view that opens next.
  let latestLoad = 0;
  let lastSurprise = "";

  /** A marked place may no longer be shared. */
  const wishes = $derived(storedWishes.filter((id) => places.some((place) => place.id === id)));
  // Marks are read only while they narrow the list, so that marking does not redraw the map.
  const visible = $derived(
    places.filter((place) => matches(place, filters, (id) => wishes.includes(id))),
  );
  const selected = $derived(places.find((place) => place.id === view.id) ?? null);

  whenSessionExpires(() => {
    if (status === "ready") isSessionExpired = true;
  });

  async function load() {
    const current = ++latestLoad;
    try {
      const answer = await api.places();
      if (current !== latestLoad) return; // A newer answer is on its way.
      places = answer;
      if (status !== "ready") {
        status = "ready";
        openAddress();
      }
      if (notice === STALE_LIST) notice = "";
    } catch (error) {
      if (current !== latestLoad) return;
      const code = error instanceof ApiError ? error.status : 0;
      if (status === "ready") {
        notice = explain(error, STALE_LIST);
      } else if (code === 401) status = "login";
      else if (code === 404 && !isOwner) status = "bad-link";
      else status = "error";
    }
  }

  /*
   * Each view is a browser history entry, so the phone's Back button moves inside the app.
   * The order is always list, detail, form; moving between places replaces the detail.
   */

  /** Start from the place named by a guest's address, with the list one step behind it. */
  function openAddress() {
    const id = isOwner ? null : linkedPlace(location.hash);
    const place = places.find((item) => item.id === id);
    const current = history.state as View | null;
    if (place && !matches(place, filters)) filters = { ...NO_FILTERS };
    if (place && current?.name === "detail" && current.id === id) {
      show(current); // Reloaded: the list is already behind.
      return;
    }
    // The same words for hidden, deleted and invented places.
    if (id && !place) nextNotice = "Il posto di questo link non è nell'elenco.";
    navigate(LIST, "replaceState");
    if (place) navigate({ name: "detail", id: place.id }, "pushState", placeFragment(place.id));
  }

  function show(next: View) {
    // The browser history can still name a place that was deleted.
    if (next.id && !places.some((place) => place.id === next.id)) next = LIST;
    const previousId = view.id;
    view = next;
    notice = nextNotice;
    nextNotice = "";
    hasUnsavedEdits = false;
    const place = next.name === "form" ? places.find((item) => item.id === next.id) : null;
    draft = place ? { lat: place.lat, lng: place.lng } : null;
    if (next.name === "list" && previousId) {
      void tick().then(() =>
        // The row is gone when its mark was just removed from the narrowed list.
        (
          document.querySelector<HTMLElement>(`[data-place="${previousId}"]`) ??
          document.querySelector<HTMLElement>(".only-wished")
        )?.focus(),
      );
    }
  }

  function navigate(
    next: View,
    method: "pushState" | "replaceState" = "pushState",
    fragment = "", // Only a shared link names its place in the address.
  ) {
    history[method](next, "", location.pathname + fragment);
    show(next);
  }

  const mayLeave = () => !hasUnsavedEdits || confirm("Uscire senza salvare le modifiche?");

  function onpopstate(event: PopStateEvent) {
    if (!mayLeave()) {
      history.pushState(view, "");
      return;
    }
    // Only a new address, typed or pasted over the page, comes without a view.
    if (event.state) show(event.state as View);
    else if (status === "ready") openAddress();
  }

  function open(id: string) {
    if (view.name === "form") return; // The map is choosing a position.
    if (view.id === id || !mayLeave()) return;
    navigate({ name: "detail", id }, view.name === "list" ? "pushState" : "replaceState");
    document.getElementById("panel")?.scrollIntoView({ block: "nearest" });
  }

  function surprise() {
    const others = visible.filter((place) => place.id !== lastSurprise);
    const place = others[Math.floor(Math.random() * others.length)];
    if (!place) return;
    lastSurprise = place.id;
    open(place.id);
  }

  function openForm(id: string | null) {
    if (!mayLeave()) return;
    navigate({ name: "form", id });
    scrollTo({ top: 0 });
  }

  async function saved(id: string, input: PlaceInput, isOpen: () => boolean) {
    if (isOpen()) hasUnsavedEdits = false;
    const previous = places.find((place) => place.id === id);
    // Shown at once: if the refresh fails, a second edit must not start from the old text.
    const empty = { googleKey: null, visitedRecently: false, visits: [], photos: [] };
    places = [
      ...places.filter((place) => place !== previous),
      { ...empty, ...previous, ...input, id },
    ];
    await load();
    if (!isOpen()) return; // The owner is already elsewhere.
    nextNotice = notice;
    if (!previous) navigate({ name: "detail", id }, "replaceState");
    else history.back();
  }

  async function imported(added: number) {
    await load();
    if (view.name !== "import") return; // The owner is already elsewhere.
    nextNotice =
      notice || (added === 0 ? "Nessun posto nuovo." : `Importati: ${countPlaces(added)}.`);
    history.back();
  }

  async function deleted(id: string) {
    places = places.filter((place) => place.id !== id);
    if (view.id === id) {
      hasUnsavedEdits = false;
      history.go(view.name === "form" ? -2 : -1);
    }
    await load();
  }

  function vote(id: string, value: Vote | null) {
    const { [id]: _, ...others } = votes;
    votes = value ? { ...others, [id]: value } : others;
    writeVotes(votes);
  }

  /** Another tab voted or marked a place. Without a key, everything was cleared. */
  function onstorage({ key }: StorageEvent) {
    if (isOwner) return;
    votes = readVotes();
    if (key === null || key === WISHES_KEY) storedWishes = readWishes();
  }

  function wish(id: string) {
    storedWishes = toggleWish(storedWishes, id);
    writeWishes(storedWishes);
  }

  function clearVotes() {
    votes = {};
    writeVotes(votes);
  }

  async function copyShareLink() {
    let link = "";
    try {
      link = await ownerApi.shareLink();
      await navigator.clipboard.writeText(link);
      notice = "Link copiato. Chi lo riceve vede solo i posti consigliati.";
    } catch (error) {
      notice = link || explain(error, "Link non copiato. Controlla la connessione e riprova.");
    }
  }

  /** The owner's link is kept after a failure: some phones share only right after a tap. */
  let guestLink = isOwner ? "" : `${location.origin}/s/${shareToken}`;

  async function sharePlace({ id, name }: GuestPlace): Promise<string> {
    try {
      guestLink ||= await ownerApi.shareLink();
      const message = await shareLink(name, guestLink + placeFragment(id));
      if (isOwner) guestLink = "";
      return message;
    } catch (error) {
      return explain(error, "Link non copiato. Controlla la connessione e riprova.");
    }
  }

  async function logOut() {
    try {
      await ownerApi.logOut();
      latestLoad++; // An answer still on its way must not bring the places back.
      places = [];
      nearby.stop();
      guestLink = "";
      status = "login";
    } catch {
      notice = "Non sei uscito. Controlla la connessione e riprova.";
    }
  }

  void load();
</script>

<svelte:window {onpopstate} {onstorage} />

{#if status === "login"}
  <main><Login onsuccess={load} /></main>
{:else if status === "ready"}
  {#snippet noMap()}
    <p class="map no-map">La mappa non si è caricata. L'elenco funziona lo stesso.</p>
  {/snippet}
  <svelte:boundary failed={noMap}>
    {#await mapComponent then { default: PlacesMap }}
      <PlacesMap
        places={view.name === "form" ? [] : visible}
        selectedId={view.id}
        {draft}
        picking={view.name === "form"}
        onselect={open}
        onpick={(coordinates) => {
          draft = coordinates;
          hasUnsavedEdits = true;
        }}
      />
    {:catch}
      {@render noMap()}
    {/await}
  </svelte:boundary>
  <main id="panel">
    <header>
      <h1>Kemagnata</h1>
      {#if isOwner && view.name === "list"}
        <nav aria-label="Gestione">
          <button class="primary" onclick={() => openForm(null)}>Aggiungi posto</button>
          <button onclick={() => navigate({ name: "import", id: null })}>Importa da Google</button>
          <button onclick={copyShareLink}>Copia link</button>
          <button onclick={logOut}>Esci</button>
        </nav>
      {/if}
    </header>
    <p class="notice" role="status">{notice}</p>

    {#if view.name === "form"}
      <PlaceForm
        place={selected as OwnerPlace | null}
        known={places as OwnerPlace[]}
        bind:position={draft}
        onsaved={saved}
        onedited={() => (hasUnsavedEdits = true)}
        oncancel={() => history.back()}
      />
    {:else if view.name === "import" && isOwner}
      {#await import("./components/GoogleImport.svelte")}
        <p role="status">Un momento…</p>
      {:then { default: GoogleImport }}
        <GoogleImport
          known={places as OwnerPlace[]}
          onimported={imported}
          oncancel={() => history.back()}
        />
      {:catch}
        <p class="error" role="alert">Pagina non caricata. Controlla la connessione e riprova.</p>
        <button class="back" onclick={() => history.back()}>Tutti i posti</button>
      {/await}
    {:else if view.name === "detail" && selected}
      {#key selected.id}
        <PlaceDetail
          place={selected}
          photoUrl={api.photoUrl}
          vote={votes[selected.id]}
          onvote={isOwner ? null : (value) => vote(selected.id, value)}
          wished={wishes.includes(selected.id)}
          onwish={isOwner ? null : () => wish(selected.id)}
          onback={() => history.back()}
          onshare={() => sharePlace(selected)}
          onedit={() => openForm(selected.id)}
          onchanged={load}
          onedited={(isDirty) => (hasUnsavedEdits = isDirty)}
          ondeleted={deleted}
        />
      {/key}
    {:else}
      <FilterBar {places} {isOwner} wishCount={wishes.length} bind:filters />
      {#if places.length > 0}
        <Passport {places} visibleCount={visible.length} bind:filters />
      {/if}
      {#if visible.length > 1}
        <button class="surprise" onclick={surprise}>Sorprendimi</button>
      {/if}
      {#if !isOwner && places.length > 0}
        <TastePanel
          {places}
          {visible}
          {votes}
          bind:unknown={unknownPlaces}
          onvote={vote}
          onclear={clearVotes}
          onselect={open}
        />
      {/if}
      <PlaceList
        places={visible}
        total={places.length}
        {isOwner}
        {nearby}
        {wishes}
        onlyWished={filters.wished}
        onwish={wish}
        onselect={open}
      />
    {/if}
  </main>
  {#if isSessionExpired}
    <dialog
      bind:this={loginDialog}
      aria-label="Accesso"
      {@attach (dialog) => dialog.showModal()}
      onclose={() => {
        isSessionExpired = false;
        document.querySelector<HTMLElement>("#panel h2")?.focus();
      }}
    >
      <Login
        expired
        onsuccess={() => {
          loginDialog?.close();
          void load();
        }}
      />
    </dialog>
  {/if}
{:else}
  <main class="message">
    <h1>Kemagnata</h1>
    {#if status === "bad-link"}
      <p>Questo link non è valido o è stato cambiato. Chiedi quello nuovo a chi te l'ha mandato.</p>
    {:else if status === "error"}
      <p>Non riesco a caricare i posti. Controlla la connessione e riprova.</p>
      <button class="primary" onclick={load}>Riprova</button>
    {:else}
      <p role="status">Apparecchio la tavola…</p>
    {/if}
  </main>
{/if}
