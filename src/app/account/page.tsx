import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogOutIcon } from "lucide-react";
import {
  getAppointments,
  getCurrentUser,
  getNotifications,
  getOrders,
  getProfileData,
  getRewards,
} from "@/lib/api";
import { getSession } from "@/lib/session";
import { logoutAction } from "@/app/actions/auth";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

type OrderRow = {
  id: number;
  status?: string;
  payment_status?: string;
  total_amount?: number;
  created_at?: string;
};

const EMPTY_NOTIFICATIONS = {
  unread_count: 0,
  data: { current_page: 1, data: [], last_page: 1, per_page: 5, total: 0 },
};

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [user, profile, appointments, orders, rewards, notifications] =
    await Promise.all([
      safe(getCurrentUser(session.token), null),
      safe(getProfileData(session.userId, session.token), null),
      safe(getAppointments(session.token), {
        upcoming_appointments: [],
        past_appointments: [],
      }),
      safe(getOrders(session.userId, session.token), [] as OrderRow[]),
      safe(getRewards(session.token), { reward_points: 0, rewards: [] }),
      safe(getNotifications(session.token, 5), EMPTY_NOTIFICATIONS),
    ]);

  const orderRows = orders as OrderRow[];
  const displayName =
    user?.name || profile?.name || session.mobile || "My Account";

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
            {displayName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {session.mobile ? `+91 ${session.mobile}` : profile?.address ?? ""}
            {profile?.member_from ? ` · Member since ${profile.member_from}` : ""}
          </p>
        </div>

        <form action={logoutAction}>
          <Button
            type="submit"
            variant="outline"
            className="rounded-full bg-transparent"
          >
            <LogOutIcon className="size-4" />
            Logout
          </Button>
        </form>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {/* Rewards */}
        <Card className="rounded-2xl border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Reward Points</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-primary">
              {rewards.reward_points}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              1 point = ₹1 off at checkout
            </p>
            {rewards.rewards.length > 0 && (
              <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                {rewards.rewards.slice(0, 4).map((r, i) => (
                  <li key={r.id ?? i} className="flex justify-between gap-2">
                    <span>{r.description ?? r.type ?? "Reward"}</span>
                    <span className="font-semibold text-foreground">
                      {r.points ?? 0}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="rounded-2xl border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Notifications
              {notifications.unread_count > 0 && (
                <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                  {notifications.unread_count} new
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {notifications.data.data.length === 0 ? (
              <p className="text-xs text-muted-foreground">No notifications yet.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {notifications.data.data.map((n) => (
                  <li key={n.id} className="rounded-lg border p-2">
                    <p className="font-semibold text-foreground">
                      {n.title ?? "Update"}
                    </p>
                    {n.message && (
                      <p className="mt-0.5 text-muted-foreground">{n.message}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Appointments */}
        <Card className="rounded-2xl border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.upcoming_appointments.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No upcoming appointments.
              </p>
            ) : (
              <ul className="space-y-2 text-xs">
                {appointments.upcoming_appointments.slice(0, 4).map((c) => (
                  <li key={c.id} className="rounded-lg border p-2">
                    <p className="font-semibold text-foreground">
                      {c.consultation_category ?? "Consultation"} ·{" "}
                      {c.consultation_type ?? "video"}
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                      {c.appointment_date ?? ""}
                      {c.appointment_time ? ` at ${c.appointment_time}` : ""}
                      {c.status ? ` · ${c.status}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Orders */}
      <Card className="mt-5 rounded-2xl border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {orderRows.length === 0 ? (
            <p className="text-xs text-muted-foreground">No orders yet.</p>
          ) : (
            <ul className="divide-y text-sm">
              {orderRows.slice(0, 10).map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="font-medium text-foreground">#{o.id}</span>
                  <span className="text-xs text-muted-foreground">
                    {o.created_at ? formatDate(o.created_at) : ""}
                  </span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold">
                    {o.status ?? o.payment_status ?? "—"}
                  </span>
                  <span className="text-sm font-bold">
                    ₹{o.total_amount ?? 0}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
