import { apiFetch, apiSend, qs } from "./client";
import type { Address, Prescription } from "./types";

type OkData<T> = { ok: boolean; message?: string; data: T };

// ---------- Personal info ----------

/** PATCH /user/personal-info */
export function updatePersonalInfo(
  token: string,
  input: {
    user_id: number;
    full_name?: string;
    phone_number?: string;
    age?: number | string;
    gender?: string;
  },
): Promise<AuthUserResult> {
  return apiSend<OkData<AuthUserResult>>("/user/personal-info", {
    method: "PATCH",
    json: input,
    token,
  }).then((r) => r.data);
}

type AuthUserResult = {
  id: number;
  name: string | null;
  email: string | null;
  phone: string | null;
  gender: string | null;
  age: string | null;
  reward_points: number;
  [key: string]: unknown;
};

// ---------- Addresses ----------

/** GET /user/addresses_listing?user_id= */
export async function listAddresses(
  userId: number,
  token: string,
): Promise<Address[]> {
  const json = await apiFetch<OkData<Address[]>>(
    `/user/addresses_listing${qs({ user_id: userId })}`,
    { token },
  );
  return json.data ?? [];
}

/** POST /user/addresses_add */
export function addAddress(
  token: string,
  input: Omit<Address, "id"> & { user_id: number },
): Promise<Address> {
  return apiSend<OkData<Address>>("/user/addresses_add", {
    json: input,
    token,
  }).then((r) => r.data);
}

/** PUT /user/addresses/edit/{id} (backend currently returns 500 — see collection note) */
export function editAddress(
  token: string,
  addressId: number,
  input: Record<string, unknown>,
): Promise<Address> {
  return apiSend<OkData<Address>>(`/user/addresses/edit/${addressId}`, {
    method: "PUT",
    json: input,
    token,
  }).then((r) => r.data);
}

/** DELETE /user/addresses/delete/{id} (backend currently returns 500 — see collection note) */
export function deleteAddress(token: string, addressId: number) {
  return apiSend<OkData<unknown>>(`/user/addresses/delete/${addressId}`, {
    method: "DELETE",
    token,
  });
}

// ---------- Prescriptions ----------

/** GET /user/prescriptions */
export async function listPrescriptions(token: string): Promise<Prescription[]> {
  const json = await apiFetch<OkData<Prescription[]>>("/user/prescriptions", {
    token,
  });
  return json.data ?? [];
}

/** POST /user/prescriptions (multipart: attachment file + medicine rows) */
export function addPrescription(
  token: string,
  form: FormData,
): Promise<Prescription> {
  return apiSend<OkData<Prescription>>("/user/prescriptions", {
    form,
    token,
  }).then((r) => r.data);
}

/** PUT /user/prescriptions/{id} */
export function updatePrescription(
  token: string,
  prescriptionId: number,
  input: Record<string, unknown>,
): Promise<Prescription> {
  return apiSend<OkData<Prescription>>(
    `/user/prescriptions/${prescriptionId}`,
    { method: "PUT", json: input, token },
  ).then((r) => r.data);
}

/** DELETE /user/prescriptions/{id} */
export function deletePrescription(token: string, prescriptionId: number) {
  return apiSend<OkData<unknown>>(`/user/prescriptions/${prescriptionId}`, {
    method: "DELETE",
    token,
  });
}
