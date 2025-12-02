// src/components/FeedbackModal.tsx

"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  const [name, setName] = useState("");
  const [discordX, setDiscordX] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus("idle");

    try {
      const response = await fetch("/api/submit-feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim() || null,
          discordX: discordX.trim() || null,
          message: message.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to submit feedback");
      }

      setSubmitStatus("success");
      setTimeout(() => {
        onClose();
        setName("");
        setDiscordX("");
        setMessage("");
        setSubmitStatus("idle");
      }, 6000);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle>Left Feedback</DialogTitle>
        </DialogHeader>

        <div className="mt-4">
          {submitStatus === "success" ? (
            <div className="text-center py-8">
              <p className="text-lg text-green-500 mb-2">✓ Message sent successfully!</p>
              <p className="text-sm text-muted-foreground">Thank you for your feedback.</p>
            </div>
          ) : submitStatus === "error" ? (
            <div className="text-center py-8">
              <p className="text-lg text-red-500 mb-2">✗ Failed to send message</p>
              <p className="text-sm text-muted-foreground">Please try again later.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
                className="bg-background"
              />
            </div>

            <div>
              <label htmlFor="discordX" className="block text-sm font-medium mb-2">
                Discord Username <span className="text-red-500">*</span>
              </label>
              <Input
                id="discordX"
                type="text"
                value={discordX}
                onChange={(e) => setDiscordX(e.target.value)}
                placeholder="elijah.defi.ninja"
                required
                className="bg-background"
              />
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium mb-2">
                Message <span className="text-red-500">*</span>
              </label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your feedback, suggestions, or questions..."
                required
                rows={6}
                className="bg-background resize-none"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1 border-[#825A6D]/40 hover:border-[#825A6D]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!name.trim() || !discordX.trim() || !message.trim() || isSubmitting}
                className="flex-1 bg-[#825A6D] hover:bg-[#825A6D]/90 text-white"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </Button>
            </div>
          </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

