import { redirect } from "next/navigation";

// La cancellazione vera sta in /account: questa pagina la annunciava senza farla.
export default function DeleteAccountPage() {
  redirect("/account");
}
