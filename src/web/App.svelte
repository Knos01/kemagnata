<script lang="ts">
  import type { GuestPlace, OwnerPlace } from "../shared/place";
  import type { Coordinates } from "../shared/coordinates";
  import { matches, NO_FILTERS } from "../shared/filters";
  import { ApiError, guestApi, ownerApi } from "./api";
  import FilterBar from "./components/FilterBar.svelte";
  import Login from "./components/Login.svelte";
  import PlaceDetail from "./components/PlaceDetail.svelte";
  import PlaceForm from "./components/PlaceForm.svelte";
  import PlaceList from "./components/PlaceList.svelte";
  import PlacesMap from "./components/PlacesMap.svelte";

  const shareToken = /^\/s\/([^/]+)/.exec(location.pathname)?.[1];
  const isOwner = !shareToken;
  const api = shareToken ? guestApi(decodeURIComponent(shareToken)) : ownerApi;

  let status = $state<"loading" | "ready" | "login" | "bad-link" | "error">("loading");
  let places = $state<(GuestPlace | OwnerPlace)[]>([]);
  let filters = $state({ ...NO_FILTERS });
  let view = $state<"list" | "detail" | "form">("list");
  let selectedId = $state<string | null>(null);
  let draft = $state<Coordinates | null>(null);
  let notice = $state("");

  const visible = $derived(places.filter((place) => matches(place, filters)));
  const selected = $derived(places.find((place) => place.id === selectedId) ?? null);

  async function load() {
    try {
      places = await api.places();
      status = "ready";
    } catch (error) {
      const code = error instanceof ApiError ? error.status : 0;
      if (code === 401) status = "login";
      else if (code === 404 && !isOwner) status = "bad-link";
      else status = "error";
    }
  }

  function open(id: string) {
    if (view === "form") return; // The map is choosing a position.
    selectedId = id;
    view = "detail";
    document.getElementById("panel")?.scrollIntoView({ block: "nearest" });
  }

  function showList() {
    selectedId = null;
    draft = null;
    view = "list";
  }

  function openForm(place: OwnerPlace | null) {
    selectedId = place?.id ?? null;
    draft = place ? { lat: place.lat, lng: place.lng } : null;
    view = "form";
    scrollTo({ top: 0 });
  }

  async function saved(id: string) {
    await load();
    draft = null;
    selectedId = id;
    view = "detail";
  }

  async function copyShareLink() {
    const link = await ownerApi.shareLink();
    try {
      await navigator.clipboard.writeText(link);
      notice = "Link copiato. Chi lo riceve vede solo i posti consigliati.";
    } catch {
      notice = link;
    }
  }

  async function logOut() {
    await ownerApi.logOut();
    places = [];
    showList();
    status = "login";
  }

  void load();
</script>

{#if status === "login"}
  <Login onsuccess={load} />
{:else if status === "ready"}
  <PlacesMap
    places={view === "form" ? [] : visible}
    {selectedId}
    {draft}
    picking={view === "form"}
    onselect={open}
    onpick={(coordinates) => (draft = coordinates)}
  />
  <main id="panel">
    <header>
      <h1>Kemagnata</h1>
      {#if isOwner && view === "list"}
        <nav aria-label="Gestione">
          <button class="primary" onclick={() => openForm(null)}>Aggiungi posto</button>
          <button onclick={copyShareLink}>Copia link</button>
          <button onclick={logOut}>Esci</button>
        </nav>
      {/if}
    </header>
    <p class="notice" role="status">{notice}</p>

    {#if view === "form"}
      <PlaceForm
        place={selected as OwnerPlace | null}
        known={places as OwnerPlace[]}
        bind:position={draft}
        onsaved={saved}
        oncancel={() => (selected ? ((draft = null), (view = "detail")) : showList())}
      />
    {:else if view === "detail" && selected}
      <PlaceDetail
        place={selected}
        photoUrl={api.photoUrl}
        onback={showList}
        onedit={() => openForm(selected as OwnerPlace)}
        onchanged={load}
        ondeleted={async () => {
          showList();
          await load();
        }}
      />
    {:else}
      <FilterBar {places} {isOwner} bind:filters />
      <PlaceList places={visible} total={places.length} {isOwner} onselect={open} />
    {/if}
  </main>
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
