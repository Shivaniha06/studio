"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useTransition, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { suggestRateAction } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "../ui/skeleton";

const formSchema = z.object({
  depositAmount: z.coerce
    .number({ invalid_type_error: "Please enter a valid amount." })
    .min(1000, "Amount must be at least ₹1,000."),
  tenureMonths: z.coerce
    .number({ invalid_type_error: "Please enter a valid tenure." })
    .int("Tenure must be in whole months.")
    .min(1, "Tenure must be at least 1 month."),
});

type FormValues = z.infer<typeof formSchema>;

type SuggestionResult = {
  suggestedRate: number;
  reasoning: string;
};

export function RateSuggester() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<SuggestionResult | null>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      depositAmount: 100000,
      tenureMonths: 12,
    },
  });

  function onSubmit(values: FormValues) {
    setResult(null);
    startTransition(async () => {
      const response = await suggestRateAction(values);
      if (response.success && response.data) {
        setResult(response.data);
      } else {
        toast({
          variant: "destructive",
          title: "AI Error",
          description: response.error,
        });
      }
    });
  }

  return (
    <Card className="shadow-lg border-accent/20">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-accent" />
          AI Rate Suggester
        </CardTitle>
        <CardDescription>
          Get an AI-powered interest rate suggestion based on your inputs.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="depositAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deposit Amount (₹)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tenureMonths"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tenure (in months)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Suggest Rate
            </Button>
          </form>
        </Form>
        
        {(isPending || result) && (
            <div className="mt-6 space-y-4 rounded-lg border bg-muted/50 p-4">
                <h3 className="font-semibold">Suggestion:</h3>
                {isPending ? (
                    <div className="space-y-3">
                        <Skeleton className="h-6 w-1/2" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-4/5" />
                    </div>
                ): result && (
                    <div className="space-y-2">
                         <p className="text-2xl font-bold text-primary">{result.suggestedRate.toFixed(2)}%</p>
                         <p className="text-sm text-muted-foreground">{result.reasoning}</p>
                    </div>
                )}
            </div>
        )}
      </CardContent>
    </Card>
  );
}
