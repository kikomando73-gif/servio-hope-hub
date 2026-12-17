import { createFileRoute } from "@tanstack/react-router";
import { bySlug } from "@/lib/site";
import { contentHead } from "@/lib/content-seo";
import { ProgrammePage } from "@/components/site/ProgrammePage";

export const Route = createFileRoute("/_site/programs/$slug")({
  loader: ({context,params})=>context.queryClient.ensureQueryData(bySlug("programs",params.slug)),
  head: ({loaderData})=>contentHead(loaderData,"Programme"),
  errorComponent: ()=> <p className="p-10">Programme is temporarily unavailable.</p>,
  notFoundComponent: ()=> <p className="p-10">Programme not found.</p>,
  component: () => {
    const { slug } = Route.useParams();
    return <ProgrammePage slug={slug} />;
  },
});
