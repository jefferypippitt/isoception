import { redirect } from "next/navigation";
import { firstPage } from "@/content/nav";

export default function FiguresPage() {
  redirect(firstPage("figures"));
}
