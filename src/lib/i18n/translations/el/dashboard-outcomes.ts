import type { DashboardOutcomesCopy } from "../../dashboard-outcomes";

const copy: DashboardOutcomesCopy = {
  sectionLabel: "Αποτελέσματα",
  savedLead: "Αυτόν τον μήνα οι πράκτορές σου σού εξοικονόμησαν περίπου",
  savedTail: "δουλειάς.",
  hoursUnit: "ώρ.",
  minutesUnit: "λεπ.",
  savedNone:
    "Οι πράκτορές σου δεν έχουν εργαστεί ακόμη για σένα αυτόν τον μήνα. Ξεκίνα με ένα αίτημα στη συνομιλία ή έναν αυτοματισμό.",
  actionsLine: "Ολοκληρωμένες ενέργειες: {actions} · Αιτήματα: {runs}",
  estimateNote:
    "Εκτίμηση: {perRun} λεπτά ανά ολοκληρωμένο αίτημα και {perAction} ανά ενέργεια.",
  cartsLine: "Ανακτήθηκαν {recovered} καλάθια από {sent} email ανάκτησης αυτόν τον μήνα",
  cartsLineOne: "Ανακτήθηκε 1 καλάθι από {sent} email ανάκτησης αυτόν τον μήνα",
  nextTitle: "Επόμενες εκτελέσεις",
  nextEmpty: "Κανένας προγραμματισμένος αυτοματισμός.",
  nextEmptyCta: "Δημιουργία αυτοματισμού",
  allSchedules: "Όλοι οι αυτοματισμοί",
  fixTitle: "Χρειάζεται προσοχή",
  fixNone: "Τίποτα προς διόρθωση: οι αυτοματισμοί εκτελούνται και οι συνδέσεις αποκρίνονται.",
  fixApprovalsOne: "1 ενέργεια περιμένει την έγκρισή σου",
  fixApprovalsMany: "{n} ενέργειες περιμένουν την έγκρισή σου",
  fixApprovalsCta: "Έλεγχος",
  fixScheduleLine: "«{name}»: διαδοχικές αποτυχημένες εκτελέσεις: {n}",
  fixScheduleCta: "Έλεγχος",
  fixIntegrationLine: "Η σύνδεση με {provider} δεν αποκρίνεται",
  fixIntegrationCta: "Επανασύνδεση",
  fixRunLineOne: "{agent}: μία εκτέλεση απέτυχε",
  fixRunLineMany: "{agent}: {n} εκτελέσεις απέτυχαν",
  fixRunCta: "Προβολή σφάλματος",
};

export default copy;
