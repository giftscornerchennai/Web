"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { deleteHeroBannerAction, type ActionState } from "@/app/admin/actions/hero-banners";

const initial: ActionState = {};

export function HeroBannerDeleteButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState(deleteHeroBannerAction, initial);

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm("Delete this banner?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="ghost" size="sm" disabled={pending} className="text-red-800">
        Delete
      </Button>
      {state.error ? <span className="text-xs text-red-700">{state.error}</span> : null}
    </form>
  );
}