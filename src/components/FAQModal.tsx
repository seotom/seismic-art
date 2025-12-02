// src/components/FAQModal.tsx

"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface FAQModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FAQModal({ isOpen, onClose }: FAQModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[625px] max-h-[80vh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle>Frequently Asked Questions</DialogTitle>
        </DialogHeader>
        <div className="mt-4 space-y-6">
          <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">What is Seismic Art Area?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Seismic Art Area is a place showcasing dedicated arts from the Seismic community members. It's a place to discover and motivate each other with creative works.
            </p>
          </div>
          {/* Закомментировано - информация о загрузке артов пользователями */}
          {/* <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">Who can submit art (and how many)?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Only members with the at least Magnitude 1.0 role. There are limits on the number of uploaded arts:
            </p>
            <ul className="ms-6 mt-4 mb-4 text-sm text-zinc-600 dark:text-zinc-400 list-disc">
              <li className="mb-1">Magnitude 1.0 - 1 art</li>
              <li className="mb-1">Magnitude 2.0 - 2 arts</li>
              <li className="mb-1">Magnitude 3.0 - 3 arts</li>
              <li className="mb-1">Magnitude 4.0 - 4 arts</li>
              <li className="mb-1">Magnitude 5.0 - 5 arts</li>
              <li className="mb-1">Magnitude 6.0 - 6 arts</li>
              <li className="mb-1">Magnitude 7.0 - 7 arts</li>
              <li className="mb-1">Magnitude 8.0 - 8 arts</li>
              <li className="mb-1">Magnitude 9.0 - 9 arts</li>
            </ul>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">Submit your best, favorite arts. The ones you think are worthy of being published in the Seismic Art Hall of Fame.</p>
          </div> */}
          <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">Who can submit art?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Only administrators can upload and moderate artworks. It's important for the quality of the art collection.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">Who's gonna check my arts?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Administrators review and decide whether to publish arts. This is not the place for AI art, so if you want seen your art, please don't use AI. We are incredibly appreciative of handwork arts.
            </p>
          </div>
          {/* Закомментировано - информация о голосовании */}
          {/* <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">How does voting work?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-2">
              Voting is open for members with the at least Magnitude 2.0 role. Each member can vote for their favorite arts, and the leaderboard ranks artworks based on the number of votes.
            </p>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              There are limits on the number of votes:
            </p>
            <ul className="ms-6 mt-4 text-sm text-zinc-600 dark:text-zinc-400 list-disc">
              <li className="mb-1">Magnitude 2.0 - 4 votes</li>
              <li className="mb-1">Magnitude 3.0 - 8 votes</li>
              <li className="mb-1">Magnitude 4.0 - 12 votes</li>
              <li className="mb-1">Magnitude 5.0 - 16 votes</li>
              <li className="mb-1">Magnitude 6.0 - 20 votes</li>
              <li className="mb-1">Magnitude 7.0 - 24 votes</li>
              <li className="mb-1">Magnitude 8.0 - 28 votes</li>
              <li className="mb-1">Magnitude 9.0 - 32 votes</li>
            </ul>
          </div> */}
          {/* Закомментировано - информация о Leaderboard */}
          {/* <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">What about Leaderboard?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              The leaderboard is formed based on the total number of votes. This leaderboard is reset at certain time intervals, your votes and afterload rights are also reset at certain time intervals.
            </p>
          </div> */}
          {/* Закомментировано - информация о Legends */}
          {/* <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">What is Legends?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Legends page is a special section showcasing community-recognized artworks marked as legends by admins. These arts are selected for their exceptional quality and significance.
            </p>
          </div> */}
          <div>
            <h3 className="font-semibold mb-2 underline decoration-solid">I have a question, where can I ask?</h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Just join Seismic Discord and ask your question: <a className="underline" href="https://discord.com/invite/seismic" target="_blank">https://discord.com/invite/seismic</a>. 
              Always you can write to the admins in the Seismic Discord server.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
