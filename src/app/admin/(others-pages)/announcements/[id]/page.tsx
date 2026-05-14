"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { announcementsApi, Announcement } from "@/api/announcements";
import { leadsApi, Lead } from "@/api/leads";
import Badge from "@/components/ui/badge/Badge";

export default function AnnouncementDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [sendToAll, setSendToAll] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [announcementRes, leadsRes] = await Promise.all([
        announcementsApi.getAnnouncement(id),
        leadsApi.getLeads({ per_page: 100 }),
      ]);

      if (announcementRes.success) {
        setAnnouncement(announcementRes.data);
      }

      if (leadsRes.data) {
        // Handle both array and paginated responses
        const leadsList = Array.isArray(leadsRes.data) 
          ? leadsRes.data 
          : (leadsRes.data as any).data || [];
        setLeads(leadsList);
      }
    } catch (err) {
      console.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!announcement) return;

    if (!sendToAll && selectedLeadIds.size === 0) {
      alert("Please select at least one lead to send to");
      return;
    }

    setIsSending(true);
    try {
      await announcementsApi.sendAnnouncement(announcement.id, {
        send_to_all: sendToAll,
        lead_ids: sendToAll ? undefined : Array.from(selectedLeadIds),
      });
      alert("Announcement sent successfully!");
      router.push("/admin/announcements");
    } catch (err) {
      alert("Failed to send announcement");
    } finally {
      setIsSending(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (!announcement) {
    return <div className="p-8 text-center">Announcement not found</div>;
  }

  const activeLead = leads.filter((l) => l.is_active);

  return (
    <div>
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/admin/announcements" className="hover:text-gray-700 dark:hover:text-gray-200">
          Announcements
        </Link>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        <span className="font-medium text-gray-800 dark:text-white/90">{announcement.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Announcement Preview */}
          <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] overflow-hidden">
            <div className="border-b border-gray-100 px-6 py-4 dark:border-white/[0.05]">
              <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Preview</h2>
            </div>

            <div className="px-6 py-5">
              {announcement.image_url && (
                <img src={announcement.image_url} alt="Preview" className="mb-4 rounded-lg max-h-96 w-full object-cover" />
              )}

              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{announcement.title}</h1>

              <div className="prose dark:prose-invert max-w-none">
                <div dangerouslySetInnerHTML={{ __html: announcement.body }} />
              </div>
            </div>
          </div>
        </div>

        {/* Send Panel */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] overflow-hidden sticky top-4">
            <div className="border-b border-gray-100 px-6 py-4 dark:border-white/[0.05]">
              <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Send Announcement</h2>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="flex items-center gap-3 cursor-pointer mb-3">
                  <input
                    type="radio"
                    checked={sendToAll}
                    onChange={() => setSendToAll(true)}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Send to all ({activeLead.length})</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    checked={!sendToAll}
                    onChange={() => setSendToAll(false)}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Select specific leads</span>
                </label>
              </div>

              {!sendToAll && (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {activeLead.map((lead) => (
                    <label key={lead.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedLeadIds.has(lead.id)}
                        onChange={(e) => {
                          const newSet = new Set(selectedLeadIds);
                          if (e.target.checked) {
                            newSet.add(lead.id);
                          } else {
                            newSet.delete(lead.id);
                          }
                          setSelectedLeadIds(newSet);
                        }}
                        className="rounded border-gray-300"
                      />
                      <span className="text-xs text-gray-700 dark:text-gray-300 flex-1 truncate">{lead.name}</span>
                    </label>
                  ))}
                </div>
              )}

              <button
                onClick={handleSend}
                disabled={isSending}
                className="w-full rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
              >
                {isSending ? "Sending..." : "Send Now"}
              </button>

              <div className="pt-4 border-t border-gray-100 dark:border-white/[0.05]">
                <h3 className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">Details</h3>
                <dl className="space-y-2 text-xs">
                  <div>
                    <dt className="text-gray-500 dark:text-gray-400">Status</dt>
                    <dd>
                      <Badge size="sm" color={announcement.is_active ? "success" : "error"}>
                        {announcement.is_active ? "ACTIVE" : "INACTIVE"}
                      </Badge>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-500 dark:text-gray-400">Created</dt>
                    <dd className="text-gray-800 dark:text-white/90">
                      {new Date(announcement.created_at).toLocaleDateString()}
                    </dd>
                  </div>
                  {announcement.expires_at && (
                    <div>
                      <dt className="text-gray-500 dark:text-gray-400">Expires</dt>
                      <dd className="text-gray-800 dark:text-white/90">
                        {new Date(announcement.expires_at).toLocaleDateString()}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
