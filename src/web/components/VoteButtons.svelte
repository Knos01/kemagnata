<script lang="ts">
  import type { Vote } from "../../shared/taste";

  interface Props {
    vote: Vote | undefined;
    onvote: (vote: Vote | null) => void;
  }
  let { vote, onvote }: Props = $props();
  const toggle = (value: Vote) => onvote(vote === value ? null : value);
</script>

<button aria-pressed={vote === "liked"} onclick={() => toggle("liked")}>Mi è piaciuto</button>
<button aria-pressed={vote === "disliked"} onclick={() => toggle("disliked")}>
  Non mi è piaciuto
</button>
