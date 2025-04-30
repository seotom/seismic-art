// scr/components/FAQMOdal.tsx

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
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Frequently Asked Questions</DialogTitle>
        </DialogHeader>
        <div className="mt-4 space-y-4">
          <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">What is Seismic Art Area?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Seismic Art Area is a platform where community members can share their arts and participate in voting. It’s a place to showcase creativity and connect with other art enthusiasts.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">Who can submit art (and how many)?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Only members with the at least Magnitude 3.0 role. There are limits on the number of uploaded arts: 
              <ul className="ms-6 mt-2 text-sm">
                <li className="mb-1">Magnitude 3.0 - 2 arts</li>
                <li className="mb-1">Magnitude 4.0 - 4 arts</li>
                <li className="mb-1">Magnitude 5.0 - 8 arts</li>
                <li className="mb-1">Magnitude 6.0 - 10 arts</li>
                <li className="mb-1">Magnitude 7.0 - 12 arts</li>
                <li className="mb-1">Magnitude 8.0 - 14 arts</li>
                <li className="mb-1">Magnitude 9.0 - 16 arts</li>
              </ul>
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">How does voting work?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-2">
              Voting is open for members with the at least Magnitude 2.0 role. Each member can vote for their favorite arts, and the leaderboard ranks artworks based on the number of votes. 
            </p>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">There are limits on the number of uploaded arts: 
              <ul className="ms-6 mt-2 text-sm">
                <li className="mb-1">Magnitude 2.0 - 4 voting</li>
                <li className="mb-1">Magnitude 3.0 - 8 voting</li>
                <li className="mb-1">Magnitude 4.0 - 12 voting</li>
                <li className="mb-1">Magnitude 5.0 - 16 voting</li>
                <li className="mb-1">Magnitude 6.0 - 20 voting</li>
                <li className="mb-1">Magnitude 7.0 - 24 voting</li>
                <li className="mb-1">Magnitude 8.0 - 28 voting</li>
                <li className="mb-1">Magnitude 9.0 - 32 voting</li>
              </ul>
            </p>
          </div>
          <h3 className="font-semibold mb-2 underline decoration-solid">What about leaderboard?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-2">
              The leaderboard is formed based on the total number of votes. On the first day of a new month the votes are reset to form a new leaderboard.
            </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}