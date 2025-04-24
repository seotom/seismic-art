// src/components/ArtworkCard.tsx

"use client";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { ExternalLink, ArrowUp, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";

interface ArtworkCardProps {
  id: number;
  title: string;
  description: string;
  image: string;
  username: string;
  votes?: number;
}

export function ArtworkCard({ id, title, description, image, username }: ArtworkCardProps) {
  const [votes, setVotes] = useState(0);
  const [hasVoted, setHasVoted] = useState(false);
  const [hasVotingRole, setHasVotingRole] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);

  const fetchVotes = async () => {
    try {
      const response = await fetch(`/api/vote-art?artworkId=${id}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to fetch votes");
      }

      setVotes(result.votes);
    } catch (error) {
      console.error("Error fetching votes:", error);
      setVotes(0);
    }
  };

  const checkAuthStatus = async () => {
    const cookies = document.cookie;
    // console.log(`ArtworkCard (id: ${id}) cookies:`, cookies);

    const discordId = cookies
      .split("; ")
      .find((row) => row.startsWith("discord_id="))
      ?.split("=")[1];
    const authenticated = !!discordId;
    setIsAuthenticated(authenticated);
    // console.log(`ArtworkCard (id: ${id}) isAuthenticated:`, authenticated);
    // console.log(`ArtworkCard (id: ${id}) discordId:`, discordId || "not found");

    if (discordId) {
      const cookieHasVotingRole = cookies
        .split("; ")
        .find((row) => row.startsWith("has_voting_role="))
        ?.split("=")[1];
      setHasVotingRole(cookieHasVotingRole === "true");
      // console.log(`ArtworkCard (id: ${id}) hasVotingRole:`, cookieHasVotingRole === "true");

      try {
        const response = await fetch(`/api/check-vote?artworkId=${id}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Failed to check vote");
        }

        setHasVoted(result.hasVoted);
        // console.log(`ArtworkCard (id: ${id}) hasVoted:`, result.hasVoted);
      } catch (error) {
        console.error("Error checking vote status:", error);
        setHasVoted(false);
      }
    } else {
      // console.log(`ArtworkCard (id: ${id}) discordId not found in cookies`);
      setHasVotingRole(false);
      setHasVoted(false);
    }
  };

  useEffect(() => {
    fetchVotes();
    checkAuthStatus();
  }, [id]);

  const handleVote = async () => {
    if (!hasVotingRole) {
      setError("You need the Magnitude 1.0 role to vote.");
      setTimeout(() => setError(null), 5000);
      return;
    }

    if (hasVoted) {
      setError("You have already voted for this artwork.");
      setTimeout(() => setError(null), 5000);
      return;
    }

    setIsVoting(true);

    try {
      const response = await fetch("/api/vote-art", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ artworkId: id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to vote");
      }

      setVotes(result.votes);

      const checkResponse = await fetch(`/api/check-vote?artworkId=${id}`);
      const checkResult = await checkResponse.json();

      if (!checkResponse.ok) {
        throw new Error(checkResult.error || "Failed to check vote after voting");
      }

      setHasVoted(checkResult.hasVoted);
    } catch (error) {
      console.error("Error voting:", error);
      setError(error instanceof Error ? error.message : "Failed to vote");
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
      <div className="relative w-full aspect-square">
        <a
          href={image}
          target="_blank"
          rel="noopener noreferrer"
          className="
            hover:scale-125 
            hover:opacity-60 
            hover:shadow-lg 
            transition-all 
            duration-300 
          "
        >
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover hover:-translate-y-1 transition-transform duration-300"
          />
        </a>
      </div>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <CardDescription className="line-clamp-3">{description}</CardDescription>
      </CardContent>
      <CardFooter className="text-xs text-zinc-500 italic">
        By {username}
      </CardFooter>
      {isAuthenticated ? (
        <div className="px-6 pb-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {hasVotingRole && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleVote}
                disabled={hasVoted || !hasVotingRole || isVoting}
                className={`flex items-center gap-1 bg-green-600 text-white hover:bg-green-700 
                          disabled:opacity-75 disabled:cursor-not-allowed ${isVoting ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <ArrowUp className="w-4 h-4" />
                {isVoting ? "Voting..." : hasVoted ? "You Voted!" : "Vote"}
              </Button>
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400">{votes} votes</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="w-4 h-4 text-zinc-400 cursor-pointer" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Only members with the Magnitude 1 role can vote</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>
      ) : (
        <div className="px-6 pb-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">{votes} votes</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="w-4 h-4 text-zinc-400 cursor-pointer" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Only members with the Magnitude 1 role can vote</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      )}
      {error && (
        <div className="px-6 pb-2 text-red-600 dark:text-red-400 text-xs">{error}</div>
      )}
    </Card>
  );
}