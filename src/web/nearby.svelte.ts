import type { Coordinates } from "../shared/coordinates";

const FAILURES: Record<number, string> = {
  1: "Non ho il permesso di usare la posizione. Puoi darlo nelle impostazioni del browser.",
  2: "Posizione non disponibile. Controlla che la localizzazione sia attiva.",
  3: "La posizione non arriva. Riprova tra poco.",
};
const PRIVACY = "Kemagnata non invia e non salva la tua posizione.";
const APPROXIMATE_METERS = 1000;

/** The position lives only in this object: it is never sent, stored or logged. */
export class Nearby {
  /** Where the reader is, once known: the list is then sorted from here. */
  from = $state.raw<Coordinates | null>(null);
  message = $state("");
  isSearching = $state(false);
  #latestRequest = 0;

  start() {
    // Missing in some browsers and on pages without a secure connection.
    const geolocation = navigator.geolocation as Geolocation | undefined;
    if (!geolocation) {
      this.message = "Questo browser non sa dire dove sei.";
      return;
    }
    const request = ++this.#latestRequest;
    this.isSearching = true;
    this.message = `Cerco la tua posizione. ${PRIVACY}`;
    geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request !== this.#latestRequest) return;
        this.isSearching = false;
        this.from = { lat: coords.latitude, lng: coords.longitude };
        const quality =
          coords.accuracy > APPROXIMATE_METERS
            ? " La posizione è approssimativa, quindi anche le distanze."
            : "";
        this.message = `Dal più vicino, in linea d'aria.${quality} ${PRIVACY}`;
      },
      ({ code }) => {
        if (request === this.#latestRequest) this.stop(FAILURES[code] ?? FAILURES[2]);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }

  /** Back to the normal order; an answer still on its way is ignored. */
  stop(message = "") {
    this.#latestRequest++;
    this.isSearching = false;
    this.from = null;
    this.message = message;
  }

  /** The list closed: keep the order already shown, drop a pending request and old failures. */
  leave() {
    if (!this.from) this.stop();
  }
}
