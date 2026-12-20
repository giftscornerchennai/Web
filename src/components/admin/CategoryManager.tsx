"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import {
  deleteCategoryAction,
  saveCategoryAction,
  type ActionState,
} from "@/app/admin/actions/categories";
import type { CategoryRow } from "@/types/database";

const initial: ActionState = {};

type CategoryManagerProps = {
  categories: CategoryRow[];
};

export function CategoryManager({ categories }: CategoryManagerProps) {
  const [saveState, saveAction, saving] = useActionState(saveCategoryAction, initial);
  const [editing, setEditing] = useState<CategoryRow | null>(null);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <Card padding="lg" className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead>
            <tr className="border-b border-brand-border text-caption">
              <th className="py-2 pr-4 font-medium">Name</th>
              <th className="py-2 pr-4 font-medium">Slug</th>
              <th className="py-2 pr-4 font-medium">Status</th>
              <th className="py-2 font-medium">Order</th>
              <th className="py-2 font-medium" />
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-caption">
                  No categories yet. Add your first occasion group on the right.
                </td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat.id} className="border-b border-brand-border/60">
                  <td className="py-3 pr-4 font-medium text-brand-text">{cat.name}</td>
                  <td className="py-3 pr-4 text-caption">{cat.slug}</td>
                  <td className="py-3 pr-4">
                    <Badge variant={cat.is_active ? "primary" : "neutral"}>
                      {cat.is_active ? "Active" : "Hidden"}
                    </Badge>
                  </td>
                  <td className="py-3 pr-4 tabular-nums">{cat.display_order}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/products/new?categoryId=${encodeURIComponent(cat.id)}`}>
                        <Button type="button" size="sm">
                          Add product
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditing(cat)}
                      >
                        Edit
                      </Button>
                      <CategoryDeleteButton id={cat.id} name={cat.name} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>

      <Card padding="lg">
        <h2 className="text-lg font-semibold text-brand-text">
          {editing ? "Edit category" : "Add category"}
        </h2>
        <form key={editing?.id ?? "new"} action={saveAction} className="mt-4 flex flex-col gap-3">
          {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
          <Input label="Name" name="name" required defaultValue={editing?.name} />
          <Input label="Slug" name="slug" placeholder="wedding-return-gifts" defaultValue={editing?.slug} />
          <Textarea label="Description" name="description" rows={3} defaultValue={editing?.description ?? ""} />
          <Input label="Image URL" name="imageUrl" type="url" defaultValue={editing?.image_url ?? ""} />
          <Input label="Display order" name="displayOrder" type="number" defaultValue={editing?.display_order ?? 0} />
          <label className="flex items-center gap-2 text-sm text-brand-text">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={editing?.is_active ?? true}
              className="h-4 w-4 rounded"
            />
            Active (visible on storefront when products are linked)
          </label>
          {editing ? (
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
              Cancel edit
            </Button>
          ) : null}
          {saveState.error ? (
            <p className="text-sm text-red-700" role="alert">
              {saveState.error}
            </p>
          ) : null}
          {saveState.success ? (
            <p className="text-sm text-emerald-800" role="status">
              Category saved.
            </p>
          ) : null}
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save category"}
          </Button>
        </form>
      </Card>
    </div>
  );
}

function CategoryDeleteButton({ id, name }: { id: string; name: string }) {
  const [state, action, pending] = useActionState(deleteCategoryAction, initial);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Delete category “${name}”?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="ghost" size="sm" disabled={pending}>
        Delete
      </Button>
      {state.error ? <span className="text-xs text-red-700">{state.error}</span> : null}
    </form>
  );
}