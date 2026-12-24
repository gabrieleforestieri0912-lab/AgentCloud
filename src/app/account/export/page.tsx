import { redirect } from "next/navigation";

// L'esportazione vera sta in /account: qui usciva solo la memoria del browser.
export default function ExportPage() {
  redirect("/account");
}
