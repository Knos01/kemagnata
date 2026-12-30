<script lang="ts">
  import { focusHeading } from "../focus";

  interface Props {
    onadd: () => void;
    onimport: () => void;
    oncopylink: () => void;
    onlogout: () => void;
  }
  let { onadd, onimport, oncopylink, onlogout }: Props = $props();

  const actions = $derived([
    { label: "Aggiungi posto", hint: "Segna un locale nuovo sulla mappa.", run: onadd },
    { label: "Importa da Google", hint: "Porta qui le tue recensioni.", run: onimport },
    { label: "Copia link", hint: "Chi lo riceve vede solo i posti consigliati.", run: oncopylink },
    { label: "Esci", hint: "Chiudi la sessione su questo dispositivo.", run: onlogout },
  ]);
</script>

<h2 tabindex="-1" {@attach focusHeading}>Gestisci</h2>
<ul class="manage">
  {#each actions as { label, hint, run }, index (label)}
    <li>
      <button aria-describedby={`manage-${index}`} onclick={run}>{label}</button>
      <p class="hint" id={`manage-${index}`}>{hint}</p>
    </li>
  {/each}
</ul>
