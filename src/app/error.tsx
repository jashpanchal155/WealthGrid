"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { cn } from "cn";
import { CircularGrowthLogo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: GlobalErrorProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 sm:px-6">
      <div className="w-full max-w-md space-y-4">
        <Card className="border border-border bg-card shadow-sm ring-0">
          <CardHeader className="space-y-3 pb-4 text-center">
            <div className="flex justify-center">
              <Link
                href="/"
                className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <CircularGrowthLogo size="lg" orientation="vertical" />
              </Link>
            </div>
            <div className="flex justify-center pt-1">
              <Badge
                variant="secondary"
                className="gap-1.5 bg-destructive/10 font-semibold text-destructive dark:bg-destructive/20 dark:text-red-300"
              >
                <AlertTriangle className="size-3.5" />
                <span>Something went wrong</span>
              </Badge>
            </div>
            <CardTitle className="text-xl font-bold tracking-tight text-foreground">
              Unexpected application error
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed text-muted-foreground">
              {error.message?.trim()
                ? "We encountered an issue while rendering this view. You can retry or return Home."
                : "An unexpected error occurred. Please try again or return Home."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-2.5 pt-2 pb-6">
            <Button
              type="button"
              onClick={reset}
              className="h-10 w-full gap-2 font-medium"
            >
              <RotateCcw className="size-4" />
              <span>Try Again</span>
            </Button>

            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 w-full gap-2 border-border font-medium"
              )}
            >
              <ArrowLeft className="size-4" />
              <span>Back to Home</span>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
