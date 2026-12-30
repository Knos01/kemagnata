<script lang="ts">
  interface Props {
    wished: boolean;
    ontoggle: () => void;
    /** In a list row only the flag shows; this names the element that says which place it is. */
    describedby?: string;
  }
  let { wished, ontoggle, describedby }: Props = $props();
</script>

<button
  class={["wish", { compact: describedby }]}
  aria-pressed={wished}
  aria-label={describedby ? "Voglio andarci" : undefined}
  aria-describedby={describedby}
  title={describedby ? "Voglio andarci" : undefined}
  onclick={ontoggle}
>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22V3h13l-4 5 4 5H6" /></svg>
  {#if !describedby}Voglio andarci{/if}
</button>
