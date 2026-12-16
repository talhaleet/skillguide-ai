import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { taskflowService } from "../services/taskflowService";
import type { NotificationItem } from "../types/taskflow";

export function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await taskflowService.listNotifications();
        setItems(data);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function markRead(id: string) {
    const updated = await taskflowService.markNotificationRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? updated : n)));
  }

  async function markAllRead() {
    await taskflowService.markAllNotificationsRead();
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }

  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Notifications</h1>
          <p className="mt-0.5 text-sm text-zinc-500">Recent workspace updates.</p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => void markAllRead()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-50"
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Mark all read ({unreadCount})
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs">
        {loading ? (
          <p className="p-6 text-sm text-zinc-500">Loading...</p>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <Bell className="mx-auto h-6 w-6 text-zinc-400" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-zinc-900">All caught up</p>
            <p className="mt-1 text-xs text-zinc-500">No new notifications.</p>
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {items.map((n) => (
              <li
                key={n.id}
                className={`flex items-start justify-between gap-4 p-4 ${n.is_read ? "bg-white" : "bg-teal-50/40"}`}
              >
                <div>
                  <p className="text-sm font-medium text-zinc-900">{n.title}</p>
                  <p className="mt-0.5 text-xs text-zinc-600">{n.message}</p>
                  <p className="mt-1 text-[11px] text-zinc-400">{new Date(n.created_at).toLocaleString()}</p>
                </div>
                {!n.is_read && (
                  <button
                    type="button"
                    onClick={() => void markRead(n.id)}
                    className="shrink-0 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                  >
                    Read
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
