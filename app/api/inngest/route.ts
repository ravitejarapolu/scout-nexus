import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import  {syncUnits, syncGLcodes, syncBudget } from "@/inngest/functions";
 
// Create an API that serves our functions
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [ syncUnits, syncGLcodes, syncBudget],
});