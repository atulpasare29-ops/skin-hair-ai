"use server";

import { revalidatePath } from "next/cache";
import {
  addAddress,
  addPrescription,
  applyRewardPoints,
  deleteAddress,
  deletePrescription,
  saveAboutYourself,
  updatePersonalInfo,
} from "@/lib/api";
import { requireSession } from "@/lib/session";
import type { FormState } from "./states";

/** POST /auth/about_yourself — basic profile (name, age, gender, email). */
export async function saveProfileAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const session = await requireSession();
    await saveAboutYourself(session.token, {
      full_name: String(formData.get("full_name") ?? "").trim(),
      age: String(formData.get("age") ?? "").trim(),
      gender: String(formData.get("gender") ?? "").trim(),
      phone_no: session.mobile ?? "",
      email: String(formData.get("email") ?? "").trim(),
    });
    revalidatePath("/account");
    return { ok: true, message: "Profile saved." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not save." };
  }
}

/** PATCH /user/personal-info */
export async function updatePersonalInfoAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const session = await requireSession();
    await updatePersonalInfo(session.token, {
      user_id: session.userId,
      full_name: String(formData.get("full_name") ?? "").trim(),
      phone_number: String(formData.get("phone_number") ?? session.mobile ?? ""),
      age: String(formData.get("age") ?? "").trim(),
      gender: String(formData.get("gender") ?? "").trim(),
    });
    revalidatePath("/account");
    return { ok: true, message: "Personal info updated." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not update." };
  }
}

/** POST /user/addresses_add — forwards the form fields as-is. */
export async function addAddressAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const session = await requireSession();
    const str = (key: string) => String(formData.get(key) ?? "").trim();
    const optional = (key: string) => str(key) || null;

    await addAddress(session.token, {
      user_id: session.userId,
      label: str("label") || "Home",
      phone: str("phone") || session.mobile || "",
      address_line1: str("address_line1"),
      address_line2: optional("address_line2"),
      landmark: optional("landmark"),
      city: str("city"),
      state: str("state"),
      pincode: str("pincode"),
      country: str("country") || "India",
      is_default: formData.get("is_default") === "on",
    });
    revalidatePath("/account");
    return { ok: true, message: "Address added." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not add address." };
  }
}

/** DELETE /user/addresses/edit|delete — note: backend currently 500s. */
export async function deleteAddressAction(addressId: number): Promise<void> {
  const session = await requireSession();
  await deleteAddress(session.token, addressId);
  revalidatePath("/account");
}

/** POST /user/prescriptions — multipart, forwards medicine rows + attachment. */
export async function addPrescriptionAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const session = await requireSession();
    await addPrescription(session.token, formData);
    revalidatePath("/account");
    return { ok: true, message: "Prescription added." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Could not add prescription.",
    };
  }
}

/** DELETE /user/prescriptions/{id} */
export async function deletePrescriptionAction(prescriptionId: number): Promise<void> {
  const session = await requireSession();
  await deletePrescription(session.token, prescriptionId);
  revalidatePath("/account");
}

/** POST /user/apply-reward-points — returns the ₹ discount for N points. */
export async function applyRewardsAction(points: number): Promise<FormState> {
  try {
    const session = await requireSession();
    const res = await applyRewardPoints(session.token, points);
    return {
      ok: res.ok !== false,
      message: `${res.redeem_points} points = ₹${res.discount} off.`,
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not apply points." };
  }
}
