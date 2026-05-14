"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Badge from "@/components/ui/badge/Badge";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { leadsApi, Lead } from "@/api/leads";

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", notes: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const response = await leadsApi.getLeads({ per_page: 50, search });
      if (response.success && response.data) {
        // Handle both array and paginated responses
        const leadsList = Array.isArray(response.data) 
          ? response.data 
          : (response.data as any).data || [];
        setLeads(leadsList);
      } else {
        setLeads([]);
      }
    } catch (err) {
      console.error("Failed to fetch leads");
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      await leadsApi.createLead({
        name: formData.name,
        email: formData.email,
        notes: formData.notes,
      });
      setFormData({ name: "", email: "", notes: "" });
      setShowForm(false);
      await fetchLeads();
    } catch (err) {
      alert("Failed to add lead");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (confirm("Are you sure you want to delete this lead?")) {
      try {
        await leadsApi.deleteLead(id);
        setLeads(leads.filter((l) => l.id !== id));
      } catch (err) {
        alert("Failed to delete lead");
      }
    }
  };

  const filteredLeads = leads.filter(
    (lead) =>
      lead.name.toLowerCase().includes(search.toLowerCase()) ||
      lead.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Leads / Subscribers</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Manage your email subscribers and send them announcements.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.05]">
          <div className="relative w-full sm:max-w-sm">
            <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
              className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/90 dark:placeholder:text-gray-500"
            />
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
          >
            + Add Lead
          </button>
        </div>

        {showForm && (
          <div className="border-b border-gray-100 px-5 py-4 dark:border-white/[0.05]">
            <form onSubmit={handleAddLead} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/[0.03] dark:text-white/90"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/[0.03] dark:text-white/90"
                />
                <input
                  type="text"
                  placeholder="Notes (optional)"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/[0.03] dark:text-white/90"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-brand-500 px-3 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
                >
                  {isSubmitting ? "Adding..." : "Add"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 dark:border-white/10 dark:text-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="px-5 py-12 text-center text-gray-500">Loading leads...</div>
        ) : filteredLeads.length === 0 ? (
          <div className="px-5 py-12 text-center text-gray-500">
            {search ? "No leads match your search." : "No leads found. Add one to get started!"}
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    {["Name", "Email", "Status", "Subscribed", "Actions"].map((header) => (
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
                  {filteredLeads.map((lead) => (
                    <TableRow key={lead.id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.02]">
                      <TableCell className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">{lead.name}</p>
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400">{lead.email}</p>
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <Badge size="sm" color={lead.is_active ? "success" : "error"}>
                          {lead.is_active ? "ACTIVE" : "INACTIVE"}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {new Date(lead.subscribed_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <button
                          onClick={() => handleDeleteLead(lead.id)}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-900/10"
                        >
                          Delete
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="grid gap-4 p-4 md:hidden">
              {filteredLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/[0.05] dark:bg-white/[0.03]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-white/90">{lead.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{lead.email}</p>
                    </div>
                    <Badge size="sm" color={lead.is_active ? "success" : "error"}>
                      {lead.is_active ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                  </div>
                  <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    Subscribed: {new Date(lead.subscribed_at).toLocaleDateString()}
                  </p>
                  <div className="mt-4">
                    <button
                      onClick={() => handleDeleteLead(lead.id)}
                      className="w-full rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-900/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="border-t border-gray-100 px-5 py-3 dark:border-white/[0.05]">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Total: <span className="font-medium text-gray-700 dark:text-white/90">{filteredLeads.length}</span> leads
          </p>
        </div>
      </div>
    </div>
  );
}
