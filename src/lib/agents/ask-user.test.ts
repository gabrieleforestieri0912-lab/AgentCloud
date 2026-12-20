import { describe, expect, it } from "vitest";
import {
  ASK_USER_TOOL,
  ASK_USER_TOOL_NAME,
  askUserErrorResults,
  findAskUser,
  formatAskUserAnswers,
  parseAskUserInput,
  readAskUserQuestions,
  withAskedQuestions,
} from "./ask-user";

const question = (over: Record<string, unknown> = {}) => ({
  header: "Settore",
  question: "In che settore opera il tuo business?",
  options: [
    { label: "Ristorazione", description: "Bar, ristoranti, delivery" },
    { label: "E-commerce", description: "Vendita online di prodotti" },
  ],
  multiSelect: false,
  ...over,
});

describe("parseAskUserInput", () => {
  it("accepts 1-4 questions with 2-4 options each", () => {
    const parsed = parseAskUserInput({ questions: [question(), question({ header: "Clienti", multiSelect: true })] });
    expect(parsed).toHaveLength(2);
    expect(parsed?.[0]).toEqual(question());
    expect(parsed?.[1].multiSelect).toBe(true);
  });

  it("rejects no questions, too many questions and bad options", () => {
    expect(parseAskUserInput({ questions: [] })).toBeNull();
    expect(parseAskUserInput({ questions: Array.from({ length: 5 }, () => question()) })).toBeNull();
    expect(parseAskUserInput({ questions: [question({ options: [{ label: "Solo una" }] })] })).toBeNull();
    expect(
      parseAskUserInput({
        questions: [question({ options: Array.from({ length: 5 }, (_, i) => ({ label: `Opzione ${i}` })) })],
      }),
    ).toBeNull();
    expect(parseAskUserInput({ questions: [question({ question: "  " })] })).toBeNull();
    expect(parseAskUserInput(null)).toBeNull();
    expect(parseAskUserInput({ questions: "Settore?" })).toBeNull();
  });

  it("rejects duplicate option labels and an explicit Other option", () => {
    expect(
      parseAskUserInput({ questions: [question({ options: [{ label: "A" }, { label: "a" }] })] }),
    ).toBeNull();
    const withOther = parseAskUserInput({
      questions: [question({ options: [{ label: "A" }, { label: "B" }, { label: "Altro" }] })],
    });
    expect(withOther?.[0].options.map((o) => o.label)).toEqual(["A", "B"]);
  });

  it("trims and caps lengths, defaults missing fields", () => {
    const parsed = parseAskUserInput({
      questions: [
        {
          header: "  Un titolo davvero troppo lungo per il chip  ",
          question: "  Chi sono i tuoi clienti?  ",
          options: [{ label: " Privati " }, { label: "Aziende", description: 42 }],
        },
      ],
    });
    expect(parsed?.[0].header.length).toBeLessThanOrEqual(24);
    expect(parsed?.[0].question).toBe("Chi sono i tuoi clienti?");
    expect(parsed?.[0].options).toEqual([
      { label: "Privati", description: "" },
      { label: "Aziende", description: "" },
    ]);
    expect(parsed?.[0].multiSelect).toBe(false);
  });
});

describe("findAskUser", () => {
  it("returns null when the model did not ask", () => {
    expect(findAskUser([{ id: "1", name: "web_search", input: {} }])).toBeNull();
  });

  it("returns the questions even when other tools are in the same batch", () => {
    const found = findAskUser([
      { id: "1", name: "web_search", input: {} },
      { id: "2", name: ASK_USER_TOOL_NAME, input: { questions: [question()] } },
    ]);
    expect(found?.questions).toHaveLength(1);
  });

  it("flags invalid input so the route can return an error to the model", () => {
    const found = findAskUser([{ id: "2", name: ASK_USER_TOOL_NAME, input: { questions: [] } }]);
    expect(found).toEqual({ questions: null });
  });
});

describe("askUserErrorResults", () => {
  it("answers every tool use of the batch, without running the others", () => {
    const results = askUserErrorResults([
      { id: "1", name: "web_search", input: {} },
      { id: "2", name: ASK_USER_TOOL_NAME, input: {} },
    ]);
    expect(results.map((r) => r.id)).toEqual(["1", "2"]);
    expect(results[0].content).toMatch(/not executed/i);
    expect(results[1].content).toMatch(/invalid/i);
  });
});

describe("formatAskUserAnswers", () => {
  it("writes one line per question with its header", () => {
    const questions = [question(), question({ header: "Clienti", multiSelect: true })];
    expect(formatAskUserAnswers(questions, [["Ristorazione"], ["Privati", "Aziende"]])).toBe(
      "Settore: Ristorazione\nClienti: Privati, Aziende",
    );
  });

  it("skips questions without an answer", () => {
    expect(formatAskUserAnswers([question()], [[" "]])).toBe("");
  });
});

describe("readAskUserQuestions", () => {
  it("reads the SSE payload and drops malformed data", () => {
    expect(readAskUserQuestions({ type: "ask_user", questions: [question()] })).toHaveLength(1);
    expect(readAskUserQuestions({ type: "ask_user", questions: [] })).toBeNull();
  });
});

it("exposes a tool definition the providers can send", () => {
  expect(ASK_USER_TOOL.name).toBe(ASK_USER_TOOL_NAME);
  expect(ASK_USER_TOOL.input_schema.required).toEqual(["questions"]);
});

describe("withAskedQuestions", () => {
  it("appends the questions so the next turn sees what was asked", () => {
    const text = withAskedQuestions("Per proporti un piano mi servono due dati.", [question()]);
    expect(text).toBe(
      "Per proporti un piano mi servono due dati.\n\n[Questions asked to the user with ask_user]\n- Settore: In che settore opera il tuo business? (Ristorazione / E-commerce)",
    );
  });

  it("keeps the content as is without questions and never sends an empty message", () => {
    expect(withAskedQuestions("Ciao", undefined)).toBe("Ciao");
    expect(withAskedQuestions("", [question()])).toMatch(/^\[Questions asked/);
  });
});
