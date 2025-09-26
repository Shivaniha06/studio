"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useTransition, useState } from "react";
import {
  Calculator,
  LineChart as LineChartIcon,
  Lightbulb,
  Loader2,
} from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { generateTipsAction } from "@/app/actions";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart";
import { LineChart, CartesianGrid, XAxis, YAxis, Line } from "recharts";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  principal: z.coerce
    .number({ invalid_type_error: "Please enter a valid amount." })
    .min(1000, "Principal must be at least ₹1,000."),
  rate: z.coerce
    .number({ invalid_type_error: "Please enter a valid rate." })
    .min(0.1, "Rate must be positive.")
    .max(25, "Rate seems too high."),
  tenure: z.coerce
    .number({ invalid_type_error: "Please enter a valid tenure." })
    .int("Tenure must be in whole months.")
    .min(1, "Tenure must be at least 1 month."),
  compounding: z.enum(["monthly", "quarterly", "annually"]),
  taxSlab: z.enum(["0", "10", "20", "30"]),
});

type FormValues = z.infer<typeof formSchema>;

type CalculationResult = {
  maturityAmount: number;
  interestEarned: number;
  taxLiability: number;
  netReturn: number;
};

type ChartData = {
  name: string;
  value: number;
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function FdCalculator() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [aiTips, setAiTips] = useState<string[]>([]);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 100000,
      rate: 6.5,
      tenure: 12,
      compounding: "quarterly",
      taxSlab: "20",
    },
  });

  function onSubmit(values: FormValues) {
    setResult(null);
    setChartData([]);
    setAiTips([]);

    startTransition(async () => {
      const { principal, rate, tenure, compounding, taxSlab } = values;
      const n = { monthly: 12, quarterly: 4, annually: 1 }[compounding];
      const r = rate / 100;
      const t = tenure / 12;

      const maturityAmount = principal * Math.pow(1 + r / n, n * t);
      const interestEarned = maturityAmount - principal;
      const taxLiability = interestEarned * (parseInt(taxSlab) / 100);
      const netReturn = maturityAmount - taxLiability;

      const newResult = {
        maturityAmount,
        interestEarned,
        taxLiability,
        netReturn,
      };
      setResult(newResult);

      // Generate chart data
      const newChartData: ChartData[] = [];
      const intervals = Math.min(tenure, 60); // Max 60 points on chart
      for (let i = 1; i <= tenure; i++) {
        if (tenure > 12 && i % Math.floor(tenure/intervals) !== 0 && i !== tenure) continue;
        const currentT = i / 12;
        const value = principal * Math.pow(1 + r / n, n * currentT);
        newChartData.push({ name: `M ${i}`, value: parseFloat(value.toFixed(0)) });
      }
      setChartData(newChartData);

      // Generate AI tips
      const tipsInput = {
        depositAmount: principal,
        interestRate: rate,
        tenureMonths: tenure,
        compoundingFrequency: compounding,
        maturityAmount: newResult.maturityAmount,
        interestEarned: newResult.interestEarned,
        taxLiability: newResult.taxLiability,
        netReturn: newResult.netReturn,
      };

      const aiResponse = await generateTipsAction(tipsInput);
      if (aiResponse.success && aiResponse.data) {
        setAiTips(aiResponse.data.tips);
      } else {
        toast({
          variant: "destructive",
          title: "AI Error",
          description: aiResponse.error,
        });
      }
    });
  }

  const chartConfig = {
    value: {
      label: "Value",
      color: "hsl(var(--chart-2))",
    },
    principal: {
        label: "Principal",
        color: "hsl(var(--chart-1))",
    },
  } satisfies ChartConfig;

  return (
    <div className="space-y-8">
      <Card className="shadow-lg border-primary/20">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Calculator className="h-6 w-6" />
            FD Maturity Calculator
          </CardTitle>
          <CardDescription>
            Calculate the maturity amount, interest, and tax on your Fixed
            Deposit.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="principal"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Principal Amount (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 100000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Annual Interest Rate (%)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="e.g. 6.5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="tenure"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tenure (in months)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="compounding"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Compounding Frequency</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select frequency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                          <SelectItem value="annually">Annually</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="taxSlab"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Income Tax Slab (%)</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select tax slab" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">0%</SelectItem>
                          <SelectItem value="10">10%</SelectItem>
                          <SelectItem value="20">20%</SelectItem>
                          <SelectItem value="30">30%</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={isPending} className="w-full md:w-auto">
                {isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Calculate
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {(isPending || result) && (
        <div className="space-y-8">
          <Card className="shadow-lg border-primary/20">
            <CardHeader>
              <CardTitle className="font-headline">Calculation Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-lg">
                <ResultRow label="Maturity Amount" value={result?.maturityAmount} isLoading={isPending} />
                <Separator />
                <ResultRow label="Total Interest Earned" value={result?.interestEarned} isLoading={isPending} />
                <ResultRow label="Estimated Tax Liability" value={result?.taxLiability} isLoading={isPending} isMuted/>
                <Separator />
                <ResultRow label="Post-Tax Maturity Amount" value={result?.netReturn} isLoading={isPending} isPrimary />
            </CardContent>
          </Card>
          
          <Card className="shadow-lg border-primary/20">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                    <LineChartIcon className="h-6 w-6" />
                    Investment Growth
                </CardTitle>
            </CardHeader>
            <CardContent>
                {isPending ? <Skeleton className="h-[250px] w-full" /> : 
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    <LineChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))' }} tickLine={{ stroke: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tickFormatter={(value) => currencyFormatter.format(value).replace('₹', '₹ ')} width={100} tick={{ fill: 'hsl(var(--muted-foreground))' }} tickLine={{ stroke: 'hsl(var(--muted-foreground))' }}/>
                        <ChartTooltip content={<ChartTooltipContent formatter={(value) => currencyFormatter.format(value as number)} />} />
                        <Line type="monotone" dataKey="value" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} />
                    </LineChart>
                </ChartContainer>
                }
            </CardContent>
          </Card>
          
          <Card className="shadow-lg border-primary/20">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                    <Lightbulb className="h-6 w-6 text-accent" />
                    Personalized AI Tips
                </CardTitle>
            </CardHeader>
            <CardContent>
                {isPending ? (
                    <div className="space-y-3">
                        <Skeleton className="h-5 w-full" />
                        <Skeleton className="h-5 w-4/5" />
                        <Skeleton className="h-5 w-full" />
                    </div>
                ) : (
                    <ul className="space-y-3 list-disc list-inside text-muted-foreground">
                        {aiTips.map((tip, index) => (
                            <li key={index}><span className="text-foreground">{tip}</span></li>
                        ))}
                    </ul>
                )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}


function ResultRow({ label, value, isLoading, isMuted = false, isPrimary = false }: { label: string; value: number | undefined; isLoading: boolean, isMuted?: boolean, isPrimary?: boolean }) {
    const textColor = isPrimary ? "text-primary font-bold" : isMuted ? "text-muted-foreground" : "";
    return (
        <div className="flex justify-between items-center">
            <p className={isMuted ? "text-muted-foreground": "text-foreground"}>{label}</p>
            {isLoading ? <Skeleton className="h-7 w-32" /> : 
            <p className={`font-mono ${textColor}`}>{currencyFormatter.format(value ?? 0)}</p>
            }
        </div>
    )
}
