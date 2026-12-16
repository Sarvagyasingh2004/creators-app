"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/chip";
import { CloseButton, Dialog } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/form";

/**
 * "Open lobby", "Join call" and "Join now" all lead here. Figma has no lobby
 * frame, so this is a small dialog in the same style as the others.
 */
export function LobbyDialog() {
  const call = useStore((s) => s.upcoming[0]);
  const showToast = useStore((s) => s.showToast);
  const [camera, setCamera] = useState(true);
  const [mic, setMic] = useState(true);
  const close = () => useStore.setState({ lobbyOpen: false });
  if (!call) return null;
  const first = call.name.split(" ")[0];

  return (
    <Dialog label="Call lobby" onClose={close} className="w-[440px]">
      <div className="flex flex-col gap-[18px] p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[18px]/[23px] font-semibold text-ink">Ready to join?</h2>
            <p className="t13 mt-1 text-muted">
              Check your camera and mic before you join {first}.
            </p>
          </div>
          <CloseButton onClick={close} className="mt-1 text-[13px]" />
        </div>
        <div className="grid aspect-video place-items-center rounded-xl bg-ink text-night-text">
          <div className="flex flex-col items-center gap-3">
            <Avatar name={call.name} size={52} dark />
            <p className="t12">{camera ? "Camera on" : "Camera off"} · {mic ? "Mic on" : "Mic off"}</p>
          </div>
        </div>
        <div className="flex gap-6">
          <Checkbox checked={camera} onChange={setCamera} className="gap-2.5">
            <span className="t13 font-medium">Camera</span>
          </Checkbox>
          <Checkbox checked={mic} onChange={setMic} className="gap-2.5">
            <span className="t13 font-medium">Microphone</span>
          </Checkbox>
        </div>
        <div className="grid grid-cols-2 items-start gap-2.5">
          <Button variant="outline" onClick={close}>
            Not yet
          </Button>
          <Button
            icon="VideoCamera"
            onClick={() => {
              close();
              showToast({ tone: "saved", message: `You’re in · ${first} can see you now` });
            }}
          >
            Join call
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
