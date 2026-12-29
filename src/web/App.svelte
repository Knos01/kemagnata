<script lang="ts">
  import { tick } from "svelte";
  import type { GuestPlace, OwnerPlace } from "../shared/place";
  import type { Coordinates } from "../shared/coordinates";
  import { matches, NO_FILTERS } from "../shared/filters";
  import { ApiError, explain, guestApi, ownerApi, whenSessionExpires } from "./api";
  import FilterBar from "./components/FilterBar.svelte";
  import Login from "./components/Login.svelte";
  import PlaceDetail from "./components/PlaceDetail.svelte";
  import PlaceForm from "./components/PlaceForm.svelte";
  import PlaceList from "./components/PlaceList.svelte";

  type View = { name: "list" | "detail" | "form"; id: string | null };
  const LIST: View = { name: "list", id: null };

  // The map is ten times larger than the rest: it downloads alongside and never delays the list.
  const mapComponent = import("./components/PlacesMap.svelte");
  mapComponent.catch(() => {}); // The page shows the failure once the list is ready.

  const shareToken = /^\/s\/([^/]+)/.exec(location.pathname)?.[1];
  const isOwner = !shareToken;
  const api = shareToken ? guestApi(decodeURIComponent(shareToken)) : ownerApi;

  let status = $state<"loading" | "ready" | "login" | "bad-link" | "error">("loading");
  let isSessionExpired = $state(false);
  let places = $state.raw<(GuestPlace | OwnerPlace)[]>([]);
  let filters = $state({ ...NO_FILTERS });
  let view = $state.raw<View>(LIST);
  let draft = $state.raw<Coordinates | null>(null);
  let hasUnsavedEdits = false;
  let notice = $state("");
  let latestLoad = 0;

  const visible = $derived(places.filter((place) => matches(place, filters)));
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
      status = "ready";
    } catch (error) {
      if (current !== latestLoad) return;
      const code = error instanceof ApiError ? error.status : 0;
      if (status === "ready") {
        notice = explain(error, "Elenco non aggiornato. Controlla la connessione.");
      } else if (code === 401) status = "login";
      else if (code === 404 && !isOwner) status = "bad-link";
      else status = "error";
    }
  }

  /*
   * Each view is a browser history entry, so the phone's Back button moves inside the app.
   * The order is always list, detail, form; moving between places replaces the detail.
   */
  history.replaceState(LIST, "");

  function show(next: View) {
    const previousId = view.id;
    view = next;
    notice = "";
    hasUnsavedEdits = false;
    const place = next.name === "form" ? places.find((item) => item.id === next.id) : null;
    draft = place ? { lat: place.lat, lng: place.lng } : null;
    if (next.name === "list" && previousId) {
      void tick().then(() =>
        document.querySelector<HTMLElement>(`[data-place="${previousId}"]`)?.focus(),
      );
    }
  }

  function navigate(next: View, method: "pushState" | "replaceState" = "pushState") {
    history[method](next, "");
    show(next);
  }

  function onpopstate(event: PopStateEvent) {
    if (hasUnsavedEdits && !confirm("Uscire senza salvare le modifiche?")) {
      history.pushState(view, "");
      return;
    }
    show((event.state as View | null) ?? LIST);
  }

  function open(id: string) {
    if (view.name === "form") return; // The map is choosing a position.
    navigate({ name: "detail", id }, view.name === "detail" ? "replaceState" : "pushState");
    document.getElementById("panel")?.scrollIntoView({ block: "nearest" });
  }

  function openForm(id: string | null) {
    navigate({ name: "form", id });
    scrollTo({ top: 0 });
  }

  async function saved(id: string) {
    hasUnsavedEdits = false;
    const isNew = view.id === null;
    await load();
    if (isNew) navigate({ name: "detail", id }, "replaceState");
    else history.back();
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

  async function logOut() {
    try {
      await ownerApi.logOut();
      places = [];
      status = "login";
    } catch {
      notice = "Non sei uscito. Controlla la connessione e riprova.";
    }
  }

  void load();
</script>

<svelte:window {onpopstate} />

{#if status === "login"}
  <main><Login onsuccess={load} /></main>
{:else if status === "ready"}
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
    <p class="map no-map">La mappa non si è caricata. L'elenco funziona lo stesso.</p>
  {/await}
  <main id="panel">
    <header>
      <h1>Kemagnata</h1>
      {#if isOwner && view.name === "list"}
        <nav aria-label="Gestione">
          <button class="primary" onclick={() => openForm(null)}>Aggiungi posto</button>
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
    {:else if view.name === "detail" && selected}
      {#key selected.id}
        <PlaceDetail
          place={selected}
          photoUrl={api.photoUrl}
          onback={() => history.back()}
          onedit={() => openForm(selected.id)}
          onchanged={load}
          ondeleted={async () => {
            history.back();
            await load();
          }}
        />
      {/key}
    {:else}
      <FilterBar {places} {isOwner} bind:filters />
      <PlaceList places={visible} total={places.length} {isOwner} onselect={open} />
    {/if}
  </main>
  {#if isSessionExpired}
    <dialog
      aria-label="Accesso"
      {@attach (dialog) => dialog.showModal()}
      onclose={() => (isSessionExpired = false)}
    >
      <Login
        expired
        onsuccess={() => {
          isSessionExpired = false;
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
