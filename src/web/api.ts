import type {
  GuestPlace,
  ImportedPlace,
  OwnerPlace,
  PlaceInput,
  Verdict,
  VisitInput,
} from "../shared/place";

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`);
  }
}

let onSessionExpired = () => {};
export function whenSessionExpires(handler: () => void) {
  onSessionExpired = handler;
}

/** An expired session has its own remedy; any other failure is explained by the caller. */
export const explain = (error: unknown, otherwise: string) =>
  error instanceof ApiError && error.status === 401
    ? "La sessione era scaduta. Dopo l'accesso, ripeti l'operazione."
    : otherwise;

async function request(method: string, path: string, body?: Blob | object): Promise<Response> {
  const init: RequestInit = { method };
  if (body instanceof Blob) {
    init.body = body;
  } else if (body) {
    init.body = JSON.stringify(body);
    init.headers = { "Content-Type": "application/json" };
  }
  const response = await fetch(path, init);
  if (response.status === 401 && path !== "/api/login") onSessionExpired();
  if (!response.ok) throw new ApiError(response.status);
  return response;
}

async function create(path: string, body: Blob | object): Promise<string> {
  const { id } = (await (await request("POST", path, body)).json()) as { id: string };
  return id;
}

export const guestApi = (token: string) => {
  const base = `/api/s/${encodeURIComponent(token)}`;
  return {
    places: async () => (await (await request("GET", `${base}/places`)).json()) as GuestPlace[],
    photoUrl: (id: string) => `${base}/photos/${id}`,
  };
};

export const ownerApi = {
  logIn: (passphrase: string) => request("POST", "/api/login", { passphrase }),
  logOut: () => request("POST", "/api/logout", {}),
  places: async () => (await (await request("GET", "/api/owner/places")).json()) as OwnerPlace[],
  shareLink: async () => {
    const response = await request("GET", "/api/owner/share-link");
    return location.origin + ((await response.json()) as { path: string }).path;
  },
  photoUrl: (id: string) => `/api/owner/photos/${id}`,
  createPlace: (input: PlaceInput) => create("/api/owner/places", input),
  /** Places imported before are left as they are. */
  importPlaces: (places: ImportedPlace[]) => request("POST", "/api/owner/import", { places }),
  updatePlace: (id: string, input: PlaceInput) => request("PUT", `/api/owner/places/${id}`, input),
  setVerdict: (id: string, verdict: Verdict) =>
    request("PUT", `/api/owner/places/${id}/verdict`, { verdict }),
  deletePlace: (id: string) => request("DELETE", `/api/owner/places/${id}`),
  createVisit: (placeId: string, input: VisitInput) =>
    create(`/api/owner/places/${placeId}/visits`, input),
  updateVisit: (id: string, input: VisitInput) => request("PUT", `/api/owner/visits/${id}`, input),
  deleteVisit: (id: string) => request("DELETE", `/api/owner/visits/${id}`),
  createPhoto: (placeId: string, visitId: string | null, photo: Blob) =>
    create(`/api/owner/places/${placeId}/photos${visitId ? `?visit=${visitId}` : ""}`, photo),
  deletePhoto: (id: string) => request("DELETE", `/api/owner/photos/${id}`),
};
