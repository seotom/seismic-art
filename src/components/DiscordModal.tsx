// src/components/DiscordModal.tsx

"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface DiscordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DiscordModal({ isOpen, onClose }: DiscordModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[625px] max-h-[80vh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle>Join Seismic Discord Community</DialogTitle>
        </DialogHeader>
        <div className="mt-4 space-y-6">
          <div>
            <h3 className="font-semibold mb-3 text-lg">Why Join Our Community?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-4">
              Seismic Discord is more than just a server — it's a vibrant space where creativity meets innovation. Here's why you should be part of Seismic community:
            </p>
            <ul className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
              <li className="flex items-start gap-2">
                <span className="text-[#825A6D] font-bold mt-0.5">•</span>
                <span><strong className="text-foreground">Connect with Artists:</strong> Meet talented creators, share your work, and get inspired by amazing artworks from community members.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#825A6D] font-bold mt-0.5">•</span>
                <span><strong className="text-foreground">Stay Updated:</strong> Be the first to know about new contests, featured artworks, and exciting community events.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#825A6D] font-bold mt-0.5">•</span>
                <span><strong className="text-foreground">Get Support:</strong> Ask questions, share feedback, and receive help from mods and fellow community members.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#825A6D] font-bold mt-0.5">•</span>
                <span><strong className="text-foreground">Showcase Your Art:</strong> Participate in community discussions, get your work featured, and grow as an artist.</span>
              </li>
            </ul>
          </div>
          <div className="pt-4 border-t border-[#825A6D]/30">
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
              Ready to become part of something special? Click the button below to join Seismic Discord server and start connecting with the Seismic community today!
            </p>
            <div className="flex justify-center">
              <Button
                type="button"
                onClick={() => {
                  window.open("https://discord.gg/seismic", "_blank", "noopener,noreferrer");
                }}
                className="bg-[#825A6D] hover:bg-[#825A6D]/90 text-white"
              >
                Join Discord Community
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

