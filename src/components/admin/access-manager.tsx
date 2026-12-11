import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, RefreshCw, Search, ShieldCheck, UserCheck, UserX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { listAdminUsers, setUserAuthor } from "@/lib/admin.functions";
import { canPublishWithRoles } from "@/lib/auth-utils";

export function AccessManager({ currentUserId }: { currentUserId: string }) {
  const queryClient = useQueryClient();
  const fetchUsers = useServerFn(listAdminUsers);
  const updateAuthor = useServerFn(setUserAuthor);
  const [search, setSearch] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const usersQuery = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => fetchUsers(),
  });

  const users = (usersQuery.data ?? []).filter((user) =>
    user.email.toLowerCase().includes(search.toLowerCase()),
  );

  async function toggleAuthor(userId: string, authorized: boolean) {
    setPendingId(userId);
    setError(null);
    try {
      await updateAuthor({ data: { userId, authorized } });
      await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update access.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <section aria-labelledby="access-heading">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Permissions</p>
          <h2 id="access-heading" className="mt-3 font-display font-expanded text-2xl font-black uppercase tracking-tight text-foreground">
            Author access
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Authorized authors can create journal entries and upload photos and PDFs. People appear here after they create an account on the sign-in page.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => void usersQuery.refetch()}
          className="inline-flex items-center gap-2 border border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-foreground hover:border-primary"
        >
          <RefreshCw className="size-4" /> Refresh
        </Button>
      </div>

      <label className="mt-8 flex max-w-xl items-center gap-3 border border-input bg-background px-4 py-3 focus-within:border-primary">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <span className="sr-only">Search accounts by email</span>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search accounts by email"
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>

      {error && <p role="alert" className="mt-5 text-sm text-primary">{error}</p>}

      <div className="mt-8 border border-border">
        {usersQuery.isLoading ? (
          <div className="flex items-center justify-center gap-3 p-10 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin" /> Loading accounts
          </div>
        ) : usersQuery.isError ? (
          <p role="alert" className="p-6 text-sm text-primary">Could not load accounts. Check your admin access and try again.</p>
        ) : users.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No accounts match this search.</p>
        ) : (
          <ul className="divide-y divide-border">
            {users.map((user) => {
              const isAuthor = user.roles.includes("author");
              const isAdmin = user.roles.includes("admin");
              const canPublish = canPublishWithRoles(user.roles);
              return (
                <li key={user.id} className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.email} {user.id === currentUserId && <span className="text-muted-foreground">(you)</span>}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {isAdmin && (
                        <span className="inline-flex items-center gap-1.5 border border-border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-foreground">
                          <ShieldCheck className="size-3 text-primary" /> Admin
                        </span>
                      )}
                      <span className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] ${canPublish ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>
                        {canPublish ? <UserCheck className="size-3" /> : <UserX className="size-3" />}
                        {canPublish ? "Can publish" : "Read only"}
                      </span>
                    </div>
                  </div>
                  {!isAdmin && (
                    <Button
                      type="button"
                      disabled={pendingId === user.id}
                      onClick={() => void toggleAuthor(user.id, !isAuthor)}
                      aria-label={`${isAuthor ? "Remove" : "Grant"} author access for ${user.email}`}
                      className={`inline-flex shrink-0 items-center justify-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] disabled:opacity-60 ${isAuthor ? "border border-border text-foreground hover:border-primary hover:text-primary" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}
                    >
                      {pendingId === user.id && <Loader2 className="size-4 animate-spin" />}
                      {isAuthor ? "Remove author access" : "Make author"}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
