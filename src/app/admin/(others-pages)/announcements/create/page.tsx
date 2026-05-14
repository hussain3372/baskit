"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { announcementsApi } from "@/api/announcements";
import { leadsApi } from "@/api/leads";

type FormState = {
  title: string;
  body: string;
  image_url?: string;
  is_active: boolean;
  is_pinned: boolean;
  expires_at?: string;
};

const initialForm: FormState = {
  title: "",
  body: "",
  image_url: "",
  is_active: true,
  is_pinned: false,
  expires_at: "",
};

export default function CreateAnnouncementPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendToUsers, setSendToUsers] = useState(false);
  const [step, setStep] = useState<"create" | "send">("create");

  const validate = () => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    if (!form.title.trim()) nextErrors.title = "Title is required";
    if (!form.body.trim()) nextErrors.body = "Body/Content is required";
    if (form.image_url && !form.image_url.match(/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i)) {
      nextErrors.image_url = "Invalid image URL";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCreateAnnouncement = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const response = await announcementsApi.createAnnouncement({
        title: form.title,
        body: form.body,
        image_url: form.image_url,
        is_active: form.is_active,
        is_pinned: form.is_pinned,
        expires_at: form.expires_at,
      });

      if (response.success) {
        // Move to send step
        setStep("send");
        // Store the announcement ID for sending
        sessionStorage.setItem("announcementId", response.data.id);
      }
    } catch (error) {
      alert("Failed to create announcement");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendAnnouncement = async () => {
    const announcementId = sessionStorage.getItem("announcementId");
    if (!announcementId) return;

    setIsSubmitting(true);
    try {
      await announcementsApi.sendAnnouncement(announcementId, {
        send_to_all: sendToUsers,
      });
      alert("Announcement sent successfully!");
      sessionStorage.removeItem("announcementId");
      router.push("/admin/announcements");
    } catch (error) {
      alert("Failed to send announcement");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === "send") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Send Announcement</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Choose who should receive this announcement.</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] overflow-hidden">
          <div className="px-6 py-5 space-y-4">
            <div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  checked={!sendToUsers}
                  onChange={() => setSendToUsers(false)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Send to all subscribers (Leads)</span>
              </label>
              <p className="ml-6 text-xs text-gray-500 dark:text-gray-400 mt-1">
                The announcement will be sent to all subscribers in your leads database.
              </p>
            </div>

            <div className="border-t border-gray-200 dark:border-white/10 pt-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  checked={sendToUsers}
                  onChange={() => setSendToUsers(true)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Send to registered users</span>
              </label>
              <p className="ml-6 text-xs text-gray-500 dark:text-gray-400 mt-1">
                The announcement will be sent to all users in your system who have signed up.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => setStep("create")}
            className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300 dark:hover:bg-white/[0.06]"
          >
            Back
          </button>
          <button
            onClick={handleSendAnnouncement}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Sending..." : "Send Announcement"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/admin/announcements" className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
          Announcements
        </Link>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        <span className="font-medium text-gray-800 dark:text-white/90">Create</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Announcement</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Create and customize an announcement to send to your users.
        </p>
      </div>

      <form onSubmit={handleCreateAnnouncement} className="space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] overflow-hidden">
          <div className="border-b border-gray-100 px-6 py-4 dark:border-white/[0.05]">
            <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Announcement Content</h2>
          </div>
          <div className="grid gap-5 px-6 py-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                className={`w-full rounded-xl border px-4 py-2.5 text-sm text-gray-800 outline-none transition-all focus:ring-2 focus:ring-brand-500 dark:bg-white/[0.03] dark:text-white/90 ${
                  errors.title ? "border-red-400 dark:border-red-500" : "border-gray-200 dark:border-white/10"
                }`}
                placeholder="Announcement title"
              />
              {errors.title && <p className="mt-1.5 text-xs text-red-500">{errors.title}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Content *</label>
              <textarea
                value={form.body}
                onChange={(e) => setForm((prev) => ({ ...prev, body: e.target.value }))}
                rows={6}
                className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-800 outline-none transition-all focus:ring-2 focus:ring-brand-500 dark:bg-white/[0.03] dark:text-white/90 ${
                  errors.body ? "border-red-400 dark:border-red-500" : "border-gray-200 dark:border-white/10"
                }`}
                placeholder="Write the announcement message (HTML supported)"
              />
              {errors.body && <p className="mt-1.5 text-xs text-red-500">{errors.body}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Image URL (optional)</label>
              <input
                type="url"
                value={form.image_url || ""}
                onChange={(e) => setForm((prev) => ({ ...prev, image_url: e.target.value }))}
                className={`w-full rounded-xl border px-4 py-2.5 text-sm text-gray-800 outline-none transition-all focus:ring-2 focus:ring-brand-500 dark:bg-white/[0.03] dark:text-white/90 ${
                  errors.image_url ? "border-red-400 dark:border-red-500" : "border-gray-200 dark:border-white/10"
                }`}
                placeholder="https://example.com/image.jpg"
              />
              {errors.image_url && <p className="mt-1.5 text-xs text-red-500">{errors.image_url}</p>}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] overflow-hidden">
          <div className="border-b border-gray-100 px-6 py-4 dark:border-white/[0.05]">
            <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Settings</h2>
          </div>
          <div className="grid gap-5 px-6 py-5 sm:grid-cols-2">
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Is Active</span>
              </label>
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                {/* <input
                  type="checkbox"
                  checked={form.is_pinned}
                  onChange={(e) => setForm((prev) => ({ ...prev, is_pinned: e.target.checked }))}
                  className="rounded border-gray-300"
                /> */}
                {/* <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Pin to Top</span> */}
              </label>
            </div>

            <div className="sm:col-span-2">
              {/* <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Expires At (optional)</label>
              <input
                type="datetime-local"
                value={form.expires_at || ""}
                onChange={(e) => setForm((prev) => ({ ...prev, expires_at: e.target.value }))}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-800 outline-none transition-all focus:ring-2 focus:ring-brand-500 dark:bg-white/[0.03] dark:text-white/90 dark:border-white/10"
              /> */}
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/admin/announcements"
            className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300 dark:hover:bg-white/[0.06]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Creating..." : "Next: Send Announcement"}
          </button>
        </div>
      </form>
    </div>
  );
}