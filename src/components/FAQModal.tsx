"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface FAQModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FAQModal({ isOpen, onClose }: FAQModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Frequently Asked Questions</DialogTitle>
        </DialogHeader>
        <div className="mt-4 space-y-4">
          <div>
            <h3 className="font-semibold text-lg">What is Seismic Art Area?</h3>
            <p className="text-zinc-600 dark:text-zinc-400">
              Seismic Art Area is a community platform where community members can share their arts and participate in voting. It’s a place to showcase creativity and connect with other art enthusiasts.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-lg">Who can submit art?</h3>
            <p className="text-zinc-600 dark:text-zinc-400">
              Only members with the Magnitude 4.0 role can submit art. You can check your roles in Seismic Discord.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-lg">How does voting work?</h3>
            <p className="text-zinc-600 dark:text-zinc-400">
              Voting is open to Magnitude 1.0 members. Each member can vote for their favorite arts, and the leaderboard ranks artworks based on the number of votes.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}