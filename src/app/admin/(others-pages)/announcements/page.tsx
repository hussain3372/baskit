"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Badge from "@/components/ui/badge/Badge";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { announcementsApi, Announcement } from "@/api/announcements";

const statusColors: Record<string, "success" | "warning" | "error" | "info"> = {
  active: "success",
  inactive: "warning",
  expired: "error",
};

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const response = await announcementsApi.getAnnouncements({ per_page: 20 });
      if (response.success && response.data) {
        // Handle both array and paginated responses
        const announcementsList = Array.isArray(response.data) 
          ? response.data 
          : (response.data as any).data || [];
        setAnnouncements(announcementsList);
      } else {
        setAnnouncements([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch announcements");
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatus = (announcement: Announcement): string => {
    if (!announcement.is_active) return "inactive";
    if (announcement.expires_at && new Date(announcement.expires_at) < new Date()) return "expired";
    return "active";
  };

  const deleteAnnouncement = async (id: string) => {
    if (confirm("Are you sure you want to delete this announcement?")) {
      try {
        await announcementsApi.deleteAnnouncement(id);
        setAnnouncements(announcements.filter((a) => a.id !== id));
      } catch (err) {
        alert("Failed to delete announcement");
      }
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Announcements</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Manage and send announcements to your users via email.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.05]">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">All Announcements</h2>
          <Link
            href="/admin/announcements/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
          >
            + Create Announcement
          </Link>
        </div>

        {loading ? (
          <div className="px-5 py-12 text-center text-gray-500">Loading announcements...</div>
        ) : error ? (
          <div className="px-5 py-12 text-center text-red-500">{error}</div>
        ) : announcements.length === 0 ? (
          <div className="px-5 py-12 text-center text-gray-500">No announcements found. Create one to get started!</div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    {["Title", "Status", "Created", "Created By", "Actions"].map((header) => (
                      <TableCell
                        key={header}
                        isHeader
                        className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400"
                      >
                        {header}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {announcements.map((announcement) => (
                    <TableRow key={announcement.id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.02]">
                      <TableCell className="px-5 py-4">
                        <div>
                          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{announcement.title}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{announcement.body}</p>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <Badge size="sm" color={statusColors[getStatus(announcement)]}>
                          {getStatus(announcement).toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {new Date(announcement.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {announcement.creator?.email || "Admin"}
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/announcements/${announcement.id}`}
                            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-white/[0.06]"
                          >
                            View
                          </Link>
                          {/* <Link
                            href={`/admin/announcements/${announcement.id}/edit`}
                            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-white/[0.06]"
                          >
                            Edit
                          </Link> */}
                          <button
                            onClick={() => deleteAnnouncement(announcement.id)}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-900/10"
                          >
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
              {announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/[0.05] dark:bg-white/[0.03]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800 dark:text-white/90">{announcement.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{announcement.body}</p>
                    </div>
                    <Badge size="sm" color={statusColors[getStatus(announcement)]}>
                      {getStatus(announcement).toUpperCase()}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400">
                    <span>{new Date(announcement.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link
                      href={`/admin/announcements/${announcement.id}`}
                      className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-center text-xs font-medium text-gray-700 dark:border-white/10 dark:text-gray-300"
                    >
                      View
                    </Link>
                    <Link
                      href={`/admin/announcements/${announcement.id}/edit`}
                      className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-center text-xs font-medium text-gray-700 dark:border-white/10 dark:text-gray-300"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}