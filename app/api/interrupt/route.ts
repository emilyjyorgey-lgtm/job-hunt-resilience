import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

const client = new Anthropic();

export async function POST(request: Request) {
  const { jobTitle, company } = await request.json();

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 256,
    system:
      "You generate short pattern interrupts for people who just received a job rejection. " +
      "Write 2-4 sentences that are surprising, distracting, or perspective-shifting — " +
      "something that yanks their attention completely away from the rejection. " +
      "Do not be motivational. Do not mention the job, the company, or the rejection. " +
      "Do not give advice. Be weird, specific, or unexpectedly fascinating.",
    messages: [
      {
        role: "user",
        content: `Generate a pattern interrupt for someone who just got rejected from a ${jobTitle} role at ${company}.`,
      },
    ],
  });

  const content =
    message.content[0].type === "text" ? message.content[0].text : "";

  return NextResponse.json({ content });
}
