"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { SubmitButton } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";

const VIEW = 376; // preview square in the design
const RING_SHARE = 280 / VIEW; // visible circle, relative to the square
const OUTPUT = 320; // saved photo
const MAX_ZOOM = 3;

type Point = { x: number; y: number };

/** Frame 3f crop: drag to move, slide or scroll to zoom. Also shows the failed state. */
export function CropDialog({
  src,
  onCancel,
  onRetry,
  onSave,
}: {
  src: string;
  onCancel: () => void;
  onRetry: () => void;
  onSave: (dataUrl: string) => void;
}) {
  const image = useRef<HTMLImageElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const drag = useRef<{ from: Point; start: Point } | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [view, setView] = useState(VIEW);
  const [failed, setFailed] = useState(src === "failed");
  const [zoom, setZoom] = useState(1.48);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });

  // The square shrinks on small phones, and the circle shrinks with it.
  useEffect(() => {
    const square = preview.current;
    if (!square) return;
    const observer = new ResizeObserver(() => setView(square.clientWidth));
    observer.observe(square);
    return () => observer.disconnect();
  }, []);
  const ring = view * RING_SHARE;

  // At zoom 1 the image just covers the circle.
  const base = size ? ring / Math.min(size.w, size.h) : 1;

  /** Keeps the circle covered by the photo at all times. */
  function clamp(point: Point, z: number): Point {
    if (!size) return point;
    const limitX = Math.max(0, (size.w * base * z - ring) / 2);
    const limitY = Math.max(0, (size.h * base * z - ring) / 2);
    return {
      x: Math.min(limitX, Math.max(-limitX, point.x)),
      y: Math.min(limitY, Math.max(-limitY, point.y)),
    };
  }

  function changeZoom(next: number) {
    const z = Math.min(MAX_ZOOM, Math.max(1, next));
    setOffset(clamp({ x: (offset.x * z) / zoom, y: (offset.y * z) / zoom }, z));
    setZoom(z);
  }

  function save() {
    if (!image.current || !size) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = OUTPUT;
    const scale = (base * zoom * OUTPUT) / ring;
    const w = size.w * scale;
    const h = size.h * scale;
    canvas
      .getContext("2d")
      ?.drawImage(
        image.current,
        OUTPUT / 2 - w / 2 + (offset.x * OUTPUT) / ring,
        OUTPUT / 2 - h / 2 + (offset.y * OUTPUT) / ring,
        w,
        h,
      );
    onSave(canvas.toDataURL("image/jpeg", 0.85));
  }

  return (
    <Dialog
      label={failed ? "Upload failed" : "Crop your photo"}
      onClose={onCancel}
      className="mt-[max(16px,calc(50dvh-320px))]! mb-4! w-[440px] rounded-[20px]! font-inter shadow-crop! backdrop:bg-white/17!"
    >
      <div className="flex flex-col items-center gap-5 p-5 sm:p-8">
        <h2 className="text-[22px]/[27px] font-bold">{failed ? "Upload failed" : "Crop your photo"}</h2>
        <p className="text-center text-[13px]/[16px] text-muted">
          {failed
            ? "Check your connection and try again."
            : "For best results, use a PNG or JPG image at least 300 × 300px."}
        </p>

        {failed ? (
          <div className="flex aspect-square w-full max-w-[376px] flex-col items-center justify-center gap-3.5 rounded-xl bg-sand pb-[9px]">
            <span className="grid size-14 place-items-center rounded-full bg-white text-error">
              <Icon name="Warning" size={28} />
            </span>
            <p className="text-[14px]/[17px] font-medium">Upload failed</p>
          </div>
        ) : (
          <>
            <div
              ref={preview}
              className="relative aspect-square w-full max-w-[376px] cursor-grab touch-none overflow-hidden rounded-xl bg-night select-none active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { from: { x: e.clientX, y: e.clientY }, start: offset };
              }}
              onPointerMove={(e) => {
                if (!drag.current) return;
                const { from, start } = drag.current;
                setOffset(clamp({ x: start.x + e.clientX - from.x, y: start.y + e.clientY - from.y }, zoom));
              }}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              onWheel={(e) => changeZoom(zoom - e.deltaY / 400)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob, measured on load */}
              <img
                ref={image}
                src={src}
                alt=""
                draggable={false}
                onLoad={(e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                onError={() => setFailed(true)}
                style={{
                  width: size ? size.w * base : undefined,
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
                  visibility: size ? "visible" : "hidden",
                }}
                className="absolute top-1/2 left-1/2 max-w-none"
              />
              <span
                aria-hidden
                style={{ width: ring, height: ring }}
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 rounded-full shadow-[inset_0_0_0_2px_#fff,0_0_0_400px_rgb(0_0_0/0.3)]"
              />
            </div>

            <div className="flex w-full items-center gap-3.5" style={{ maxWidth: VIEW }}>
              <Icon name="Image" className="text-subtle" />
              <input
                type="range"
                min={1}
                max={MAX_ZOOM}
                step={0.01}
                value={zoom}
                onChange={(e) => changeZoom(Number(e.target.value))}
                aria-label="Zoom"
                className="h-5 min-w-0 flex-1 cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:size-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#c9c9c9] [&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-line [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-line [&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#c9c9c9]"
              />
              <Icon name="Image" size={20} />
            </div>
          </>
        )}

        <div className="flex w-full items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-lg py-3.5 text-[14px]/[17px] font-medium text-muted hover:bg-surface"
          >
            Cancel
          </button>
          <SubmitButton type="button" onClick={failed ? onRetry : save} medium className="w-[55%]!">
            {failed ? "Try Again" : "Save Photo"}
          </SubmitButton>
        </div>
      </div>
    </Dialog>
  );
}
