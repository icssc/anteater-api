import { Info } from "lucide-react";
import type React from "react";
import type { UseFormReturn } from "react-hook-form";
import type { CreateKeyFormValues } from "@/app/actions/types";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface Props {
  form: UseFormReturn<CreateKeyFormValues>;
}

const RateLimitBypassField: React.FC<Props> = ({ form }) => {
  return (
    <FormField
      control={form.control}
      name="rateLimitBypass"
      render={({ field }) => (
        <FormItem>
          <div className="flex item-center gap-2">
            <FormLabel>Bypass Rate Limit</FormLabel>
            <TooltipProvider>
              <Tooltip delayDuration={100}>
                <TooltipTrigger type="button" aria-label="About rate limits">
                  <Info className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>
                    Bypass rate limit checks entirely. Should only be given to high-traffic,
                    trusted, ICSSC applications such as AntAlmanac!
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <FormControl>
            <Switch
              checked={field.value || false}
              onCheckedChange={field.onChange}
              className="data-[state=checked]:bg-destructive"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default RateLimitBypassField;
