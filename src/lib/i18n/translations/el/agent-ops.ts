import type { AgentOpsCopy } from "../../agent-ops";

const copy: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 ενέργεια σε αναμονή",
    pendingMany: "{n} ενέργειες σε αναμονή",
    review: "Έλεγχος",
    hide: "Κλείσιμο",
    approve: "Έγκριση",
    reject: "Απόρριψη",
    approved: "Εγκρίθηκε",
    rejected: "Απορρίφθηκε",
    openAll: "Άνοιγμα όλων των εγκρίσεων",
    error: "Η απόφαση δεν αποθηκεύτηκε. Δοκίμασε ξανά.",
    thisChat: "Σε αυτή τη συνομιλία",
    previewLabel: "Διάβασε το κείμενο που θα σταλεί",
    proposes: "Αίτημα από {agent}: {action}",
    listLabel: "Ενέργειες που περιμένουν έγκριση",
  },
  status: {
    runNow: "Εκτέλεση τώρα",
    running: "Έναρξη…",
    started: "Ξεκίνησε: παρακολούθησέ το στο Mission Control",
    lastRun: "Τελευταία εκτέλεση",
    never: "δεν έχει εκτελεστεί ποτέ",
    nextRun: "Επόμενη",
    noSchedule: "Κανένας αυτοματισμός για αυτόν τον πράκτορα",
    createSchedule: "Δημιουργία αυτοματισμού",
    chooseSchedule: "Ποιος αυτοματισμός να εκτελεστεί;",
    viewRun: "Προβολή λεπτομερειών",
    statusSucceeded: "ολοκληρώθηκε",
    statusFailed: "απέτυχε",
    statusRunning: "σε εξέλιξη",
    statusWaiting: "αναμένει έγκριση",
    statusQueued: "στην ουρά",
    statusCancelled: "ακυρώθηκε",
    errorRateLimited:
      "Πάρα πολλές χειροκίνητες εκτελέσεις την τελευταία ώρα. Δοκίμασε ξανά αργότερα.",
    errorBusy: "Αυτός ο αυτοματισμός εκτελείται ήδη.",
    errorGeneric: "Δεν ξεκίνησε. Δοκίμασε ξανά.",
  },
  schedulesEmpty: {
    title: "Χρειάζεσαι έναν ενεργό πράκτορα",
    body: "Οι αυτοματισμοί είναι εργασίες που κάνει ένας πράκτορας μόνος του, τις ώρες που επιλέγεις. Ενεργοποίησε έναν πράκτορα από την Αγορά και επίστρεψε εδώ για να τον προγραμματίσεις.",
    cta: "Επίλεξε πράκτορα",
  },
};

export default copy;
