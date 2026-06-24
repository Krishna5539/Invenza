import { useState } from "react";
import { useForm } from "react-hook-form";
import Spinner from "../components/Spinner";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import PageHeader from "../components/PageHeader";
import { useApi } from "../hooks/useApi";
import { useToast } from "../context/ToastContext";
import { extractErrorMessage } from "../api/axios";
import { customerService } from "../services/customerService";

export default function Customers() {
  const toast = useToast();
  const { data, loading, error, refetch } = useApi(
    () => customerService.list(),
    []
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm();

  const openCreate = () => {
    reset({ full_name: "", email: "", phone: "" });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    try {
      await customerService.create({
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        phone: values.phone?.trim() || null,
      });
      toast.success("Customer added successfully.");
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await customerService.remove(deleting.id);
      toast.success("Customer deleted.");
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="Manage your customer records"
        action={
          <button className="btn-primary" onClick={openCreate}>
            + Add Customer
          </button>
        }
      />

      <div className="card">
        {loading ? (
          <Spinner label="Loading customers..." />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : data.length === 0 ? (
          <EmptyState
            title="No customers yet"
            subtitle="Add your first customer to get started."
            action={
              <button className="btn-primary mt-2" onClick={openCreate}>
                + Add Customer
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-night-900 text-left text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Full Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-night-border">
                {data.map((c) => (
                  <tr key={c.id} className="hover:bg-night-800">
                    <td className="px-5 py-3 font-medium text-content">
                      {c.full_name}
                    </td>
                    <td className="px-5 py-3 text-muted">{c.email}</td>
                    <td className="px-5 py-3 text-muted">{c.phone || "—"}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        className="text-danger hover:underline"
                        onClick={() => setDeleting(c)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title="Add Customer" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input
              className="input"
              {...register("full_name", { required: "Full name is required" })}
            />
            {errors.full_name && (
              <p className="mt-1 text-xs text-danger">{errors.full_name.message}</p>
            )}
          </div>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              className="input"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address",
                },
              })}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-danger">{errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" {...register("phone")} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Create"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        message={`Delete customer "${deleting?.full_name}"? This cannot be undone.`}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
        loading={busy}
      />
    </div>
  );
}
