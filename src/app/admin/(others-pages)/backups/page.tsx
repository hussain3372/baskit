"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { backupsApi, BackupItem, BackupStatsData } from "@/api/backups";
import { Database, HardDriveDownload, RefreshCcw, ShieldAlert, Trash2 } from "lucide-react";

const statCards = [
  {
    key: "total_backups",
    label: "Total Backups",
    icon: Database,
    tone: "from-[#4E0A0B] to-[#8B2C2D]",
  },
  {
    key: "total_size_formatted",
    label: "Storage Used",
    icon: HardDriveDownload,
    tone: "from-slate-700 to-slate-900",
  },
  {
    key: "latest_backup",
    label: "Latest Backup",
    icon: RefreshCcw,
    tone: "from-emerald-600 to-emerald-800",
  },
  {
    key: "latest_backup_created_at",
    label: "Last Created",
    icon: ShieldAlert,
    tone: "from-amber-600 to-amber-800",
  },
] as const;

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function parseDateFromFilename(filename?: string | null) {
  if (!filename) return null;

  const match = filename.match(/_(\d{8})_(\d{6})\.sql\.gz$/i);
  if (!match) return null;

  const [, datePart, timePart] = match;
  const year = Number(datePart.slice(0, 4));
  const month = Number(datePart.slice(4, 6)) - 1;
  const day = Number(datePart.slice(6, 8));
  const hour = Number(timePart.slice(0, 2));
  const minute = Number(timePart.slice(2, 4));
  const second = Number(timePart.slice(4, 6));
  const parsedDate = new Date(year, month, day, hour, minute, second);

  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

function formatBackupCreatedAt(backup: BackupItem) {
  if (backup.created_at && backup.created_at !== "Unknown") {
    return formatDate(backup.created_at);
  }

  const parsedDate = parseDateFromFilename(backup.filename);
  return parsedDate ? formatDate(parsedDate.toISOString()) : "Unknown";
}

function formatRelative(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatBackupRelative(backup: BackupItem) {
  if (backup.created_at && backup.created_at !== "Unknown") {
    return formatRelative(backup.created_at);
  }

  const parsedDate = parseDateFromFilename(backup.filename);
  return parsedDate ? formatRelative(parsedDate.toISOString()) : "—";
}

export default function BackupsPage() {
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [stats, setStats] = useState<BackupStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBackups, setTotalBackups] = useState(0);
  const [source, setSource] = useState<"db" | "r2">("db");
  const [allowFallbackRemote, setAllowFallbackRemote] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchBackups = useCallback(async () => {
    try {
      setLoading(true);
      setNotice(null);

      const queryParams: Record<string, any> = { 
        page: currentPage, 
        per_page: 10,
        source: source,
        fallback_remote: allowFallbackRemote,
      };

      const [backupsResponse, statsResponse] = await Promise.all([
        backupsApi.getBackups(queryParams),
        backupsApi.getStats(),
      ]);

      if (backupsResponse.success) {
        setBackups(backupsResponse.data || []);
        setTotalBackups(backupsResponse.pagination?.total || backupsResponse.data?.length || 0);
        setTotalPages(backupsResponse.pagination?.last_page || 1);
      } else {
        setBackups([]);
        setTotalBackups(0);
        setTotalPages(1);
      }

      if (statsResponse.success) {
        setStats(statsResponse.data);
      } else {
        setStats(null);
      }
    } catch (error) {
      setBackups([]);
      setStats(null);
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to fetch backups",
      });
    } finally {
      setLoading(false);
    }
  }, [currentPage, source, allowFallbackRemote]);

  useEffect(() => {
    fetchBackups();
  }, [fetchBackups, refreshIndex]);

  const statValueMap = useMemo(() => {
    const latestBackupDate = stats?.latest_backup_created_at
      ? stats.latest_backup_created_at
      : parseDateFromFilename(stats?.latest_backup);

    return {
      total_backups: stats?.total_backups ?? totalBackups,
      total_size_formatted: stats?.total_size_formatted ?? "0 B",
      latest_backup: stats?.latest_backup ?? "—",
      latest_backup_created_at: latestBackupDate
        ? (latestBackupDate instanceof Date
            ? formatRelative(latestBackupDate.toISOString())
            : formatRelative(String(latestBackupDate)))
        : "—",
    } as Record<string, string | number>;
  }, [stats, totalBackups]);

  const runAction = async (action: "create" | "restore" | "delete", backupIdentifier?: string) => {
    const confirmMessage =
      action === "create"
        ? "Create a new database backup now?"
        : action === "restore"
          ? "Restore this backup? This will replace the current database contents."
          : "Delete this backup permanently?";

    if (!window.confirm(confirmMessage)) return;

    try {
      setNotice(null);
      setActionLoadingId(backupIdentifier || action);

      if (action === "create") {
        const response = await backupsApi.createBackup();
        setNotice({ type: "success", message: response.message || "Backup created successfully" });
      }

      if (action === "restore" && backupIdentifier) {
        const response = await backupsApi.restoreBackup(backupIdentifier);
        setNotice({ type: "success", message: response.message || "Backup restored successfully" });
      }

      if (action === "delete" && backupIdentifier) {
        const response = await backupsApi.deleteBackup(backupIdentifier);
        setNotice({ type: "success", message: response.message || "Backup deleted successfully" });
      }

      setRefreshIndex((value) => value + 1);
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : `Failed to ${action} backup`,
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-[#8B2C2D]/20 bg-gradient-to-br from-[#4E0A0B] via-[#6E1718] to-[#1f1111] px-6 py-8 text-white shadow-xl shadow-[#4E0A0B]/10 sm:px-8">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at top right, rgba(255,255,255,0.35), transparent 28%), radial-gradient(circle at bottom left, rgba(255,255,255,0.18), transparent 24%)" }} />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium tracking-wide text-white/90">
              Admin backup console
            </span>
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">Database Backups</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
                Create, review, restore, and delete database backups from the admin side. This page is wired to your backup endpoints and keeps the sidebar navigation visible.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => runAction("create")}
            disabled={actionLoadingId === "create"}
            className="relative inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#4E0A0B] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <RefreshCcw size={18} />
            Create Backup
          </button>
        </div>
      </div>

      {notice && (
        <div className={`rounded-2xl border px-4 py-3 text-sm ${notice.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-900/10 dark:text-emerald-300" : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-900/10 dark:text-red-300"}`}>
          {notice.message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          const value = statValueMap[card.key];

          return (
            <div key={card.key} className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/[0.05] dark:bg-white/[0.03]">
              <div className={`absolute right-0 top-0 h-24 w-24 -translate-y-6 translate-x-6 rounded-full bg-gradient-to-br ${card.tone} opacity-10`} />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
                  <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{String(value)}</p>
                </div>
                <div className={`rounded-2xl bg-gradient-to-br ${card.tone} p-3 text-white shadow-lg`}>
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white shadow-sm dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.05]">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Backup Records</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {backups.length} of {totalBackups} backups
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="source-filter" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Source:
              </label>
              <select
                id="source-filter"
                value={source}
                onChange={(e) => setSource(e.target.value as "db" | "r2")}
                className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 transition-colors hover:border-gray-300 dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:border-white/20"
              >
                <option value="db">Database</option>
                <option value="r2">R2 Storage</option>
              </select>
            </div>
{/* 
            <label className="inline-flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={allowFallbackRemote}
                onChange={(e) => setAllowFallbackRemote(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Allow DB→R2 fallback
            </label> */}

            <button
              type="button"
              onClick={() => setRefreshIndex((value) => value + 1)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/[0.04]"
            >
              <RefreshCcw size={16} />
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="px-5 py-14 text-center text-gray-500">Loading backups...</div>
        ) : backups.length === 0 ? (
          <div className="px-5 py-14 text-center text-gray-500">No backups found yet. Create your first backup from the button above.</div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    {["File", "Size", "Created", "Storage Path", "Actions"].map((header) => (
                      <TableCell key={header} isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                        {header}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {backups.map((backup) => (
                      <TableRow key={backup.id ?? backup.filename} className="transition-colors hover:bg-gray-50/60 dark:hover:bg-white/[0.02]">
                      <TableCell className="px-5 py-4">
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{backup.filename}</p>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">ID: {backup.id ? `${backup.id.slice(0, 10)}...` : '—'}</p>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">{backup.size_formatted}</TableCell>
                      <TableCell className="px-5 py-4">
                        <div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{formatBackupCreatedAt(backup)}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{formatBackupRelative(backup)}</p>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                        <span className="rounded-lg bg-gray-100 px-2 py-1 font-mono text-xs text-gray-700 dark:bg-white/[0.06] dark:text-gray-300">{backup.path}</span>
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => runAction("restore", backup.id || backup.path)}
                            disabled={(!backup.id && !backup.path) || actionLoadingId === (backup.id || backup.path)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-900/40 dark:text-emerald-400 dark:hover:bg-emerald-900/10"
                          >
                            Restore
                          </button>
                          <button
                            type="button"
                            onClick={() => runAction("delete", backup.id || backup.path)}
                            disabled={(!backup.id && !backup.path) || actionLoadingId === (backup.id || backup.path)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900/40 dark:text-red-400 dark:hover:bg-red-900/10"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="grid gap-4 p-4 md:hidden">
              {backups.map((backup) => (
                <div key={backup.id ?? backup.filename} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-white/[0.05] dark:bg-white/[0.03]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{backup.filename}</p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{backup.size_formatted} · {formatRelative(backup.created_at)}</p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">ID: {backup.id ? `${backup.id.slice(0,10)}...` : '—'}</p>
                    </div>
                    <Badge size="sm" color="info">Backup</Badge>
                  </div>

                  <div className="mt-3 space-y-2 text-xs text-gray-500 dark:text-gray-400">
                    <p><span className="font-medium text-gray-700 dark:text-gray-300">Created:</span> {formatBackupCreatedAt(backup)}</p>
                    <p className="break-all"><span className="font-medium text-gray-700 dark:text-gray-300">Path:</span> {backup.path}</p>
                  </div>

                    <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => runAction("restore", backup.id || backup.path)}
                      disabled={(!backup.id && !backup.path) || actionLoadingId === (backup.id || backup.path)}
                      className="flex-1 rounded-xl border border-emerald-200 px-3 py-2 text-center text-xs font-medium text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-900/40 dark:text-emerald-400"
                    >
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction("delete", backup.id || backup.path)}
                      disabled={(!backup.id && !backup.path) || actionLoadingId === (backup.id || backup.path)}
                      className="flex-1 rounded-xl border border-red-200 px-3 py-2 text-center text-xs font-medium text-red-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900/40 dark:text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.05]">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((value) => Math.max(1, value - 1))}
              disabled={currentPage === 1 || loading}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-gray-300"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage((value) => Math.min(totalPages, value + 1))}
              disabled={currentPage >= totalPages || loading}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-gray-300"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}