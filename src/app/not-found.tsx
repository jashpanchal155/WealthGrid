import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { cn } from "cn";
import { CircularGrowthLogo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NotFoundPage() {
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
                className="gap-1.5 bg-primary/10 font-semibold text-primary tabular-nums dark:bg-[#193152] dark:text-[#93C5FD]"
              >
                <FileQuestion className="size-3.5" />
                <span>404 — Page Not Found</span>
              </Badge>
            </div>
            <CardTitle className="text-xl font-bold tracking-tight text-foreground">
              We couldn&apos;t find that page
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed text-muted-foreground">
              The link may be outdated or moved. Head back to WealthGrid Home to
              use the FD, SIP, and Loan calculators.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-2 pb-6">
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 w-full gap-2 font-medium"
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
