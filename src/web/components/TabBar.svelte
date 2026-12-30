<script lang="ts" module>
  export type Tab = "list" | "passport" | "taste" | "manage";
</script>

<script lang="ts">
  interface Props {
    isOwner: boolean;
    /** Null while a place, a form or the import is open. */
    current: Tab | null;
    onchoose: (tab: Tab) => void;
  }
  let { isOwner, current, onchoose }: Props = $props();

  const tabs = $derived<{ tab: Tab; icon: string; label: string }[]>([
    { tab: "list", icon: "🍽️", label: "Posti" },
    { tab: "passport", icon: "🧭", label: "Passaporto" },
    isOwner
      ? { tab: "manage", icon: "✏️", label: "Gestisci" }
      : { tab: "taste", icon: "💜", label: "Gusti" },
  ]);
</script>

<nav class="tab-bar" aria-label="Sezioni">
  {#each tabs as { tab, icon, label } (tab)}
    <button aria-current={current === tab ? "page" : undefined} onclick={() => onchoose(tab)}>
      <span aria-hidden="true">{icon}</span>
      {label}
    </button>
  {/each}
</nav>
