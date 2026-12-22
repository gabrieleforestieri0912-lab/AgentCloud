import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "Δημιούργησε κάτι νέο",
  items: [
    {
      kind: "document",
      label: "Έγγραφα",
      prompt:
        "Θέλω να δημιουργήσω ένα έγγραφο. Ρώτησέ με για το θέμα, το κοινό και το ύφος και μετά ετοίμασέ το ως ολοκληρωμένο artifact.",
    },
    {
      kind: "presentation",
      label: "Παρουσιάσεις",
      prompt:
        "Θέλω να δημιουργήσω μια παρουσίαση. Ρώτησέ με για το θέμα, το κοινό και τον αριθμό των διαφανειών και μετά ετοίμασέ την.",
    },
    {
      kind: "design",
      label: "Σχέδια",
      prompt:
        "Θέλω να δημιουργήσω ένα σχέδιο. Ρώτησέ με τι χρειάζομαι (λογότυπο, landing page, μακέτα περιβάλλοντος χρήστη) και μετά ετοίμασέ το ως artifact.",
    },
  ],
};

export default copy;
