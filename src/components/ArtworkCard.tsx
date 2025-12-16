// src/components/ArtworkCard.tsx

"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { sanitizeUrl, extractXHandle, createXProfileUrl } from "@/lib/url-sanitizer";
// Закомментировано - иконки для голосования больше не используются
// import { ArrowUp, ArrowDown, HelpCircle } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";

interface ArtworkCardProps {
  id: number;
  title: string;
  description: string;
  image: string;
  username: string;
  xPostUrl?: string | null;
  created_at: string; // Время загрузки из базы
  hideVoting?: boolean;
}

export function ArtworkCard({ id, title, description, image, username, xPostUrl, created_at, hideVoting = true }: ArtworkCardProps) {
  // Закомментировано - функционал голосования отключен
  // const [votes, setVotes] = useState(0);
  // const [hasVoted, setHasVoted] = useState(false);
  // const [hasVotingRole, setHasVotingRole] = useState(false);
  // const [isAuthenticated, setIsAuthenticated] = useState(false);
  // const [error, setError] = useState<string | null>(null);
  // const [isVoting, setIsVoting] = useState(false);
  // const [isUnvoting, setIsUnvoting] = useState(false);
  // const [voteLimit, setVoteLimit] = useState<number>(0);
  // const [currentVotes, setCurrentVotes] = useState<number>(0);
  // const [votingEnabled, setVotingEnabled] = useState<boolean | null>(null);

  // Закомментировано - функции для работы с голосованием
  // const fetchVotes = useCallback(async () => {
  //   try {
  //     const response = await fetch(`/api/vote-art?artworkId=${id}`);
  //     const result = await response.json();
  //     if (!response.ok) throw new Error(result.error || "Failed to fetch votes");
  //     setVotes(result.votes);
  //   } catch (error) {
  //     console.error("Error fetching votes:", error);
  //     setVotes(0);
  //   }
  // }, [id]);

  // const updateVoteCount = useCallback(async () => {
  //   try {
  //     const response = await fetch("/api/update-vote-count", { method: "POST" });
  //     const result = await response.json();
  //     if (!response.ok) throw new Error(result.error || "Failed to update vote count");
  //     setCurrentVotes(result.voteCount ?? 0);
  //     setVoteLimit(result.vote_limit ?? 0);
  //     return result.voteCount;
  //   } catch (error) {
  //     console.error("Error updating vote count:", error);
  //     setCurrentVotes(0);
  //     setVoteLimit(0);
  //     return null;
  //   }
  // }, []);

  // const checkAuthStatus = useCallback(async () => {
  //   const cookies = document.cookie;
  //   const discordId = cookies.split("; ").find((row) => row.startsWith("discord_id="))?.split("=")[1];
  //   const hasVotingRoleCookie = cookies.split("; ").find((row) => row.startsWith("has_voting_role="))?.split("=")[1];

  //   setIsAuthenticated(!!discordId);
  //   setHasVotingRole(hasVotingRoleCookie === "true");

  //   if (discordId) {
  //     await updateVoteCount();
  //     try {
  //       const response = await fetch(`/api/check-vote?artworkId=${id}`);
  //       const result = await response.json();
  //       if (!response.ok) throw new Error(result.error || "Failed to check vote");
  //       setHasVoted(result.hasVoted);
  //     } catch (error) {
  //       console.error("Error checking vote status:", error);
  //       setHasVoted(false);
  //     }
  //   } else {
  //     setHasVotingRole(false);
  //     setHasVoted(false);
  //     setCurrentVotes(0);
  //     setVoteLimit(0);
  //   }

  //   try {
  //     const response = await fetch("/api/check-voting");
  //     const result = await response.json();
  //     if (response.ok) setVotingEnabled(result.votingEnabled);
  //   } catch (error) {
  //     console.error("Error fetching voting status:", error);
  //     setVotingEnabled(true);
  //   }
  // }, [id, updateVoteCount]);

  // useEffect(() => {
  //   const initializeCard = async () => {
  //     await Promise.all([fetchVotes(), checkAuthStatus()]);
  //   };
  //   initializeCard();
  // }, [id, fetchVotes, checkAuthStatus]);

  // useEffect(() => {
  //   if (error) {
  //     const timer = setTimeout(() => setError(null), 5000);
  //     return () => clearTimeout(timer);
  //   }
  // }, [error]);

  // const handleVote = async () => {
  //   if (!votingEnabled) {
  //     setError("Voting is currently disabled");
  //     return;
  //   }
  //   if (!hasVotingRole) {
  //     setError("You need a Magnitude 2.0 or higher role to vote.");
  //     return;
  //   }
  //   if (currentVotes >= voteLimit) {
  //     setError(`You have reached your voting limit of ${voteLimit} votes for your role.`);
  //     return;
  //   }
  //   if (hasVoted) {
  //     setError("You have already voted for this artwork.");
  //     return;
  //   }
  //   setIsVoting(true);
  //   try {
  //     const response = await fetch("/api/vote-art", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ artworkId: id }),
  //     });
  //     const result = await response.json();
  //     if (!response.ok) throw new Error(result.error || "Failed to vote");
  //     setVotes(result.votes);
  //     const checkResponse = await fetch(`/api/check-vote?artworkId=${id}`);
  //     const checkResult = await checkResponse.json();
  //     if (!checkResponse.ok) throw new Error(checkResult.error || "Failed to check vote after voting");
  //     setHasVoted(checkResult.hasVoted);
  //     setCurrentVotes(currentVotes + 1);
  //     await updateVoteCount();
  //   } catch (error) {
  //     console.error("Error voting:", error);
  //     setError(error instanceof Error ? error.message : "Failed to vote");
  //   } finally {
  //     setIsVoting(false);
  //   }
  // };

  // const handleUnvote = async () => {
  //   if (!votingEnabled) {
  //     setError("Voting is currently disabled");
  //     return;
  //   }
  //   setIsUnvoting(true);
  //   try {
  //     const response = await fetch("/api/vote-art", {
  //       method: "DELETE",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ artworkId: id }),
  //     });
  //     const result = await response.json();
  //     if (!response.ok) throw new Error(result.error || "Failed to remove vote");
  //     setVotes(result.votes);
  //     const checkResponse = await fetch(`/api/check-vote?artworkId=${id}`);
  //     const checkResult = await checkResponse.json();
  //     if (!checkResponse.ok) throw new Error(checkResult.error || "Failed to check vote after unvoting");
  //     setHasVoted(checkResult.hasVoted);
  //     setCurrentVotes(currentVotes - 1);
  //     await updateVoteCount();
  //   } catch (error) {
  //     console.error("Error removing vote:", error);
  //     setError(error instanceof Error ? error.message : "Failed to remove vote");
  //   } finally {
  //     setIsUnvoting(false);
  //   }
  // };

  // Проверка валидности даты с новым форматом
  const displayDate = (() => {
    if (!created_at) return "N/A";
    const date = new Date(created_at);
    date.setHours(date.getHours() - 7);
    return isNaN(date.getTime()) ? "N/A" : date.toLocaleString("en-GB", {
      timeZone: "Asia/Novosibirsk",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false, // 24-часовой формат
    });
  })();

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col border-2 border-[#825A6D]/50 hover:border-[#825A6D] group bg-card">
      <div className="relative w-full aspect-square overflow-hidden">
        <a
          href={image}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:scale-125 hover:opacity-60 hover:shadow-lg transition-all duration-300"
        >
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover hover:-translate-y-1 transition-transform duration-300"
          />
        </a>
      </div>
      <CardHeader className="pb-3">
        <CardTitle className="text-xl font-semibold text-foreground">{title}</CardTitle>
      </CardHeader>
      {description && description.trim() && (
        <CardContent className="flex-grow pb-3">
          <CardDescription className="line-clamp-3 text-base text-muted-foreground">{description}</CardDescription>
        </CardContent>
      )}
      <CardFooter className="text-sm text-muted-foreground flex flex-col items-start gap-2 pt-3 border-t border-border/60">
        <div className="mb-3">
          <span className="font-bold">By</span>{" "}
          {xPostUrl ? (
            (() => {
              // Безопасно извлекаем handle из xPostUrl
              const handle = extractXHandle(xPostUrl);
              const profileUrl = handle ? createXProfileUrl(handle) : null;
              
              // Безопасно санитизируем URL перед использованием
              const safeProfileUrl = profileUrl || sanitizeUrl(xPostUrl);
              
              if (safeProfileUrl) {
                return (
                  <a
                    href={safeProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground hover:text-[#825A6D] transition-colors font-medium underline decoration-dotted underline-offset-2"
                  >
                    {username}
                  </a>
                );
              }
              
              // Если URL невалиден, просто показываем username без ссылки
              return <span>{username}</span>;
            })()
          ) : (
            username
          )}
        </div>
        {xPostUrl && (() => {
          // Безопасно санитизируем URL перед использованием
          const safeXPostUrl = sanitizeUrl(xPostUrl);
          
          if (safeXPostUrl) {
            return (
              <div className="mb-3">
                <a
                  href={safeXPostUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-foreground hover:text-[#825A6D] transition-colors underline decoration-dotted underline-offset-2"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span className="font-medium">Link to X proof</span>
                </a>
              </div>
            );
          }
          
          // Если URL невалиден, не показываем ссылку
          return null;
        })()}
        <div>
          <span className="font-bold">Uploaded (UTC):</span> {displayDate}
        </div>
      </CardFooter>
      {/* Закомментировано - функционал голосования отключен */}
      {/* {!hideVoting && isAuthenticated && (
        <>
          {votingEnabled === null ? (
            <div className="px-6 pb-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-20 h-8 bg-zinc-300 animate-pulse rounded" />
                <div className="flex items-center gap-2">
                  <span className="w-12 h-4 bg-zinc-300 animate-pulse rounded" />
                  <div className="w-4 h-4 bg-zinc-300 animate-pulse rounded" />
                </div>
              </div>
            </div>
          ) : votingEnabled ? (
            <div className="px-6 pb-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                {hasVotingRole && (
                  <>
                    {!hasVoted ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleVote}
                        disabled={hasVoted || currentVotes >= voteLimit || isVoting}
                        className={`flex items-center gap-1 bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-75 disabled:cursor-not-allowed ${isVoting ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <ArrowUp className="w-4 h-4" />
                        {isVoting ? "Voting..." : "Vote"}
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleUnvote}
                        disabled={isUnvoting}
                        className={`flex items-center gap-1 bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-75 disabled:cursor-not-allowed ${isUnvoting ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <ArrowDown className="w-4 h-4" />
                        {isUnvoting ? "Removing..." : "Get Back Vote"}
                      </Button>
                    )}
                  </>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400">{votes} votes</span>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-4 h-4 text-zinc-400 cursor-pointer" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Only members with at least Magnitude 2.0 can vote (Your limit: {voteLimit} votes)</p>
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
                      <p>Voting is currently disabled</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          )}
        </>
      )} */}
      {/* Закомментировано - отображение ошибок голосования */}
      {/* {error && (
        <div className="px-6 pb-2 text-red-600 dark:text-red-400 text-xs">{error}</div>
      )} */}
    </Card>
  );
}
