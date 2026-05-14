"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { announcementsApi, Announcement } from "@/api/announcements";

type FormState = Omit<Announcement, "id" | "created_by" | "created_at" | "updated_at" | "creator">;

export default function EditAnnouncementPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    title: "",
    body: "",
    image_url: "",
    is_active: true,
    is_pinned: false,
    expires_at: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchAnnouncement();
  }, [id]);

  const fetchAnnouncement = async () => {
    try {
      const response = await announcementsApi.getAnnouncement(id);
      if (response.success) {
        setForm({
          title: response.data.title,
          body: response.data.body,
          image_url: response.data.image_url || "",
          is_active: response.data.is_active,
          is_pinned: response.data.is_pinned,
          expires_at: response.data.expires_at || "",
        });
      }
    } catch (err) {
      alert("Failed to load announcement");
    } finally {
      setIsLoading(false);
    }
  };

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

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await announcementsApi.updateAnnouncement(id, form);
      alert("Announcement updated successfully!");
      router.push(`/admin/announcements/${id}`);
    } catch (error) {
      alert("Failed to update announcement");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/admin/announcements" className="hover:text-gray-700 dark:hover:text-gray-200">
          Announcements
        </Link>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        <span className="font-medium text-gray-800 dark:text-white/90">Edit</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Announcement</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Update the announcement details.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03] overflow-hidden">
          <div className="border-b border-gray-100 px-6 py-4 dark:border-white/[0.05]">
            <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Content</h2>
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
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Image URL (optional)
              </label>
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
                <input
                  type="checkbox"
                  checked={form.is_pinned}
                  onChange={(e) => setForm((prev) => ({ ...prev, is_pinned: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Pin to Top</span>
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Expires At (optional)
              </label>
              <input
                type="datetime-local"
                value={form.expires_at || ""}
                onChange={(e) => setForm((prev) => ({ ...prev, expires_at: e.target.value }))}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-800 outline-none transition-all focus:ring-2 focus:ring-brand-500 dark:bg-white/[0.03] dark:text-white/90 dark:border-white/10"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href={`/admin/announcements/${id}`}
            className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300 dark:hover:bg-white/[0.06]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Updating..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}