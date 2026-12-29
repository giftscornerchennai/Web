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
  seedMenuCategoriesAction,
  type ActionState,
} from "@/app/admin/actions/categories";
import {
  menuNavDisplayOrder,
  partitionCategoriesForAdmin,
  type ShopNavItem,
} from "@/config/shop-nav";
import type { CategoryRow } from "@/types/database";

const initial: ActionState = {};

type CategoryManagerProps = {
  categories: CategoryRow[];
};

type FormPreset = {
  name: string;
  slug: string;
  displayOrder: number;
  lockSlug: boolean;
};

export function CategoryManager({ categories }: CategoryManagerProps) {
  const [saveState, saveAction, saving] = useActionState(saveCategoryAction, initial);
  const [seedState, seedAction, seeding] = useActionState(seedMenuCategoriesAction, initial);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [preset, setPreset] = useState<FormPreset | null>(null);

  const { occasions, combos, materials } = partitionCategoriesForAdmin(categories);

  function openMaterialForm() {
    setEditing(null);
    setPreset(null);
  }

  function openMenuCreate(menu: ShopNavItem) {
    setEditing(null);
    setPreset({
      name: menu.label,
      slug: menu.slug,
      displayOrder: menuNavDisplayOrder[menu.slug] ?? 0,
      lockSlug: true,
    });
  }

  function openEdit(cat: CategoryRow) {
    setEditing(cat);
    setPreset(null);
  }

  const formKey = editing?.id ?? preset?.slug ?? "material-new";
  const formName = editing?.name ?? preset?.name ?? "";
  const formSlug = editing?.slug ?? preset?.slug ?? "";
  const formDisplayOrder = editing?.display_order ?? preset?.displayOrder ?? 0;
  const lockSlug = preset?.lockSlug ?? false;
  const formTitle = editing
    ? "Edit category"
    : preset
      ? "Create menu category"
      : "Add material category";

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="text-caption max-w-xl text-sm">
            Header links for Shop by occasion and Combos are defined in site config. Create matching
            rows here so you can assign products to those URLs.
          </p>
          <form
            action={seedAction}
            onSubmit={(e) => {
              if (!confirm("Create all missing Shop by occasion and Combo categories in the database?")) {
                e.preventDefault();
              }
            }}
          >
            <Button type="submit" size="sm" variant="secondary" disabled={seeding}>
              {seeding ? "Creating…" : "Create all missing menu categories"}
            </Button>
            {seedState.error ? (
              <p className="mt-1 text-xs text-red-700" role="alert">
                {seedState.error}
              </p>
            ) : null}
            {seedState.message ? (
              <p className="mt-1 text-xs text-emerald-800" role="status">
                {seedState.message}
              </p>
            ) : null}
          </form>
        </div>

        <Card padding="lg" className="overflow-x-auto">
          <CategorySectionTable
            title="Shop by occasion"
            rows={occasions}
            onCreateMenu={openMenuCreate}
            onEdit={openEdit}
          />
          <CategorySectionTable
            title="Combos"
            rows={combos}
            onCreateMenu={openMenuCreate}
            onEdit={openEdit}
            className="mt-8 border-t border-brand-border pt-8"
          />
          <div className={materials.length > 0 ? "mt-8 border-t border-brand-border pt-8" : "mt-8"}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-brand-text">Materials</h3>
              <Button type="button" size="sm" variant="ghost" onClick={openMaterialForm}>
                Add material category
              </Button>
            </div>
            {materials.length === 0 ? (
              <p className="text-caption text-sm">No material categories yet (e.g. Brass, Bottles).</p>
            ) : (
              <CategoryMaterialTable categories={materials} onEdit={openEdit} />
            )}
          </div>
        </Card>
      </div>

      <Card padding="lg">
        <h2 className="text-lg font-semibold text-brand-text">{formTitle}</h2>
        <form key={formKey} action={saveAction} className="mt-4 flex flex-col gap-3">
          {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
          <Input label="Name" name="name" required defaultValue={formName} />
          <Input
            label="Slug"
            name="slug"
            placeholder="wedding-return-gifts"
            defaultValue={formSlug}
            readOnly={lockSlug}
            className={lockSlug ? "bg-brand-muted" : undefined}
          />
          {lockSlug ? (
            <p className="text-caption -mt-1 text-xs">Slug is fixed to match the storefront menu.</p>
          ) : null}
          <Textarea
            label="Description"
            name="description"
            rows={3}
            defaultValue={editing?.description ?? ""}
          />
          <Input
            label="Image URL"
            name="imageUrl"
            type="url"
            defaultValue={editing?.image_url ?? ""}
          />
          <Input
            label="Display order"
            name="displayOrder"
            type="number"
            defaultValue={formDisplayOrder}
          />
          <label className="flex items-center gap-2 text-sm text-brand-text">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={editing?.is_active ?? true}
              className="h-4 w-4 rounded"
            />
            Active (visible on storefront when products are linked)
          </label>
          {editing || preset ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setEditing(null);
                setPreset(null);
              }}
            >
              Cancel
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

function CategorySectionTable({
  title,
  rows,
  onCreateMenu,
  onEdit,
  className,
}: {
  title: string;
  rows: { menu: ShopNavItem; category: CategoryRow | null }[];
  onCreateMenu: (menu: ShopNavItem) => void;
  onEdit: (cat: CategoryRow) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="mb-3 text-sm font-semibold text-brand-text">{title}</h3>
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
          {rows.map(({ menu, category }) =>
            category ? (
              <CategoryDataRow key={menu.slug} cat={category} onEdit={onEdit} />
            ) : (
              <tr key={menu.slug} className="border-b border-brand-border/60 bg-brand-muted/20">
                <td className="py-3 pr-4 font-medium text-brand-text">{menu.label}</td>
                <td className="py-3 pr-4 text-caption">{menu.slug}</td>
                <td className="py-3 pr-4" colSpan={2}>
                  <Badge variant="neutral">Not created</Badge>
                </td>
                <td className="py-3">
                  <Button type="button" size="sm" onClick={() => onCreateMenu(menu)}>
                    Create
                  </Button>
                </td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}

function CategoryMaterialTable({
  categories,
  onEdit,
}: {
  categories: CategoryRow[];
  onEdit: (cat: CategoryRow) => void;
}) {
  return (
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
        {categories.map((cat) => (
          <CategoryDataRow key={cat.id} cat={cat} onEdit={onEdit} />
        ))}
      </tbody>
    </table>
  );
}

function CategoryDataRow({
  cat,
  onEdit,
}: {
  cat: CategoryRow;
  onEdit: (cat: CategoryRow) => void;
}) {
  return (
    <tr className="border-b border-brand-border/60">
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
          <Button type="button" size="sm" variant="secondary" onClick={() => onEdit(cat)}>
            Edit
          </Button>
          <CategoryDeleteButton id={cat.id} name={cat.name} />
        </div>
      </td>
    </tr>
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