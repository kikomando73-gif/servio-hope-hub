import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
export const navigationQuery=(location:"header"|"footer")=>queryOptions({queryKey:["navigation",location],queryFn:async()=>{const {data,error}=await supabase.from("nav_items").select("id,parent_id,label,href,external,sort_order").eq("location",location).eq("visible",true).order("sort_order").order("id");if(error)throw error;return data;}});
