// src/components/LeaderboardCard.tsx

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Medal } from "lucide-react";
import Image from "next/image";

interface LeaderboardCardProps {
  rank: number;
  id: number;
  title: string;
  username: string;
  votes: number;
  imageUrl: string;
}

export default function LeaderboardCard({ rank, id, title, username, votes, imageUrl }: LeaderboardCardProps) {
  const rankStyles = {
    // 1: { color: "bg-yellow-500", icon: <Medal className="w-6 h-6 text-white" /> },
    // 2: { color: "bg-gray-400", icon: <Medal className="w-6 h-6 text-white" /> },
    // 3: { color: "bg-amber-600", icon: <Medal className="w-6 h-6 text-white" /> }, 
    1: { color: "bg-yellow-500" },
    2: { color: "bg-gray-400" }, 
    3: { color: "bg-amber-600" },
  };

  const rankStyle = rankStyles[rank as keyof typeof rankStyles] || { color: "bg-gray-300", icon: null };

  return (
    <Card className="flex items-center p-4">
      <div className={`w-12 h-12 flex items-center justify-center rounded-full ${rankStyle.color} text-lg font-bold text-white mr-4`}>
        {
          // rankStyle.icon || rank
          rank
        }
      </div>
      <div className="flex items-center gap-6 flex-1">
        <a
          href={imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative w-16 h-16 flex-shrink-0"
        >
          <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-cover rounded-md hover:opacity-80 transition-opacity"
          />
        </a>
        <div className="flex-1">
          <CardHeader className="p-0">
            <CardTitle className="text-lg">{title}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <p className="text-sm text-zinc-500">By {username}</p>
            <p className="text-sm text-zinc-400">{votes} votes</p>
          </CardContent>
        </div>
      </div>
    </Card>
  );
}