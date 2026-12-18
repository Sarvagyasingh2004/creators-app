import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

/** Frames C41 (leaving the page) and C42 (switching to Pricing). */
export function UnsavedDialog({
  saveLabel,
  stayLabel,
  onSave,
  onDiscard,
  onStay,
  children,
}: {
  saveLabel: string;
  stayLabel: string;
  onSave: () => void;
  onDiscard: () => void;
  onStay: () => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog label="Save changes to availability?" onClose={onStay} className="w-[440px]">
      <div className="flex flex-col gap-3.5 p-6">
        <h2 className="text-[18px]/[23px] font-semibold text-ink">Save changes to availability?</h2>
        <p className="text-[14px]/[21px] text-muted">{children}</p>
        <div className="flex items-start gap-2.5">
          <Button variant="outline" onClick={onDiscard} className="flex-1">
            Discard
          </Button>
          <Button onClick={onSave} className="flex-1">
            {saveLabel}
          </Button>
        </div>
        <button type="button" onClick={onStay} className="tap t13 self-center font-semibold hover:underline">
          {stayLabel}
        </button>
      </div>
    </Dialog>
  );
}
