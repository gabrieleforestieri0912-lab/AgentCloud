export function landingChatUrl(prompt: string): string {
 const query = new URLSearchParams({ q: prompt, start: "1" });
 return `/chat?${query.toString()}`;
}
