<script lang="ts">
  import { ApiError, ownerApi } from "../api";

  let { onsuccess }: { onsuccess: () => void } = $props();
  let passphrase = $state("");
  let error = $state("");
  let busy = $state(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    busy = true;
    error = "";
    try {
      await ownerApi.logIn(passphrase.trim());
      onsuccess();
    } catch (cause) {
      const isWrong = cause instanceof ApiError && cause.status === 401;
      error = isWrong
        ? "La passphrase non è corretta. Copiala di nuovo dal tuo gestore di password."
        : "Accesso non riuscito. Controlla la connessione e riprova.";
    } finally {
      busy = false;
    }
  }
</script>

<main class="message">
  <h1>Kemagnata</h1>
  <p>Hai ricevuto un link da un amico? Aprilo di nuovo: qui entra solo chi gestisce la mappa.</p>
  <form onsubmit={submit}>
    <input type="text" autocomplete="username" value="kemagnata" hidden />
    <label>
      Passphrase
      <input
        type="password"
        autocomplete="current-password"
        required
        bind:value={passphrase}
        aria-describedby="login-error"
      />
    </label>
    <p id="login-error" class="error" role="alert">{error}</p>
    <button class="primary" disabled={busy}>Entra</button>
  </form>
</main>
